// Test file to verify API connectivity
import { incomeApi } from './services/incomeApi';
import { expenseApi } from './services/expenseApi';

// Function to test income API
export async function testIncomeApi() {
  console.log('Testing Income API...');
  
  try {
    // Test getting all incomes
    const incomes = await incomeApi.getAllIncomes();
    console.log('Get all incomes:', incomes);
    
    // Test creating an income
    const newIncome = await incomeApi.createIncome({
      amount: 1000,
      category: 'Salary',
      description: 'Test income',
      date: '2025-01-01'
    });
    console.log('Create income:', newIncome);
    
    // Test getting categories
    const categories = await incomeApi.getCategories();
    console.log('Get categories:', categories);
    
  } catch (error) {
    console.error('Income API test failed:', error);
  }
}

// Function to test expense API
export async function testExpenseApi() {
  console.log('Testing Expense API...');
  
  try {
    // Test getting all expenses
    const expenses = await expenseApi.getAllExpenses();
    console.log('Get all expenses:', expenses);
    
    // Test creating an expense
    const newExpense = await expenseApi.createExpense({
      amount: 500,
      category: 'Food & Dining',
      description: 'Test expense',
      date: '2025-01-01'
    });
    console.log('Create expense:', newExpense);
    
    // Test getting categories
    const categories = await expenseApi.getCategories();
    console.log('Get categories:', categories);
    
  } catch (error) {
    console.error('Expense API test failed:', error);
  }
}

// Run tests (uncomment to use)
// testIncomeApi();
// testExpenseApi();
