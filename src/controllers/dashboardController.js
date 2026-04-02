import FinancialRecord from '../models/FinancialRecord.js';

// @desc    Get dashboard summary
// @route   GET /api/dashboard/summary
// @access  Private (All authenticated users)
export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get current month start and end
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Aggregate totals
    const totals = await FinancialRecord.aggregate([
      {
        $match: {
          userId: userId,
          date: {
            $gte: currentMonthStart,
            $lte: currentMonthEnd
          }
        }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Format totals
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    totals.forEach(item => {
      if (item._id === 'income') {
        totalIncome = item.total;
        incomeCount = item.count;
      } else if (item._id === 'expense') {
        totalExpense = item.total;
        expenseCount = item.count;
      }
    });

    const netBalance = totalIncome - totalExpense;

    // Category-wise breakdown for current month
    const categoryBreakdown = await FinancialRecord.aggregate([
      {
        $match: {
          userId: userId,
          date: {
            $gte: currentMonthStart,
            $lte: currentMonthEnd
          }
        }
      },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    // Format category breakdown
    const incomeByCategory = [];
    const expenseByCategory = [];

    categoryBreakdown.forEach(item => {
      const data = {
        category: item._id.category,
        total: item.total,
        count: item.count
      };
      if (item._id.type === 'income') {
        incomeByCategory.push(data);
      } else {
        expenseByCategory.push(data);
      }
    });

    res.status(200).json({
      success: true,
      data: {
        period: {
          start: currentMonthStart,
          end: currentMonthEnd
        },
        summary: {
          totalIncome,
          totalExpense,
          netBalance,
          incomeCount,
          expenseCount,
          totalTransactions: incomeCount + expenseCount
        },
        categoryBreakdown: {
          income: incomeByCategory,
          expense: expenseByCategory
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly trends
// @route   GET /api/dashboard/trends
// @access  Private (All authenticated users)
export const getMonthlyTrends = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get last 6 months
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const trends = await FinancialRecord.aggregate([
      {
        $match: {
          userId: userId,
          date: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format trends
    const monthlyData = {};

    trends.forEach(item => {
      const monthKey = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          income: 0,
          expense: 0,
          incomeCount: 0,
          expenseCount: 0
        };
      }

      if (item._id.type === 'income') {
        monthlyData[monthKey].income = item.total;
        monthlyData[monthKey].incomeCount = item.count;
      } else {
        monthlyData[monthKey].expense = item.total;
        monthlyData[monthKey].expenseCount = item.count;
      }
    });

    // Convert to array and calculate net
    const trendsArray = Object.values(monthlyData).map(item => ({
      ...item,
      net: item.income - item.expense
    }));

    res.status(200).json({
      success: true,
      data: {
        period: 'Last 6 months',
        trends: trendsArray
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent activity
// @route   GET /api/dashboard/recent-activity
// @access  Private (All authenticated users)
export const getRecentActivity = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 10;

    const recentActivity = await FinancialRecord.find({ userId })
      .sort('-date')
      .limit(limit)
      .select('type amount category date description createdAt');

    res.status(200).json({
      success: true,
      data: {
        count: recentActivity.length,
        activity: recentActivity
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category statistics
// @route   GET /api/dashboard/categories
// @access  Private (All authenticated users)
export const getCategoryStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { type } = req.query;

    const matchStage = { userId };
    if (type) {
      matchStage.type = type;
    }

    const categoryStats = await FinancialRecord.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' },
          min: { $min: '$amount' },
          max: { $max: '$amount' }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        type: type || 'all',
        categories: categoryStats.map(item => ({
          category: item._id,
          total: item.total,
          count: item.count,
          average: Math.round(item.average * 100) / 100,
          min: item.min,
          max: item.max
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get yearly summary
// @route   GET /api/dashboard/yearly-summary
// @access  Private (All authenticated users)
export const getYearlySummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59);

    const summary = await FinancialRecord.aggregate([
      {
        $match: {
          userId: userId,
          date: {
            $gte: yearStart,
            $lte: yearEnd
          }
        }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    summary.forEach(item => {
      if (item._id === 'income') {
        totalIncome = item.total;
        incomeCount = item.count;
      } else if (item._id === 'expense') {
        totalExpense = item.total;
        expenseCount = item.count;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        year,
        summary: {
          totalIncome,
          totalExpense,
          netBalance: totalIncome - totalExpense,
          incomeCount,
          expenseCount,
          totalTransactions: incomeCount + expenseCount
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
