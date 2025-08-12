import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiSecurity } from '@nestjs/swagger';
import { ExpenseService } from './expense.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { GetExpensesQueryDto } from './dto/get-expenses-query.dto';

@ApiTags('expense')
@ApiSecurity('API_KEY')
@Controller('expense')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create a new expense',
    description: 'Add a new expense record to track your spending'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Expense created successfully',
    schema: {
      example: {
        id: 1,
        amount: 25.50,
        category: 'food',
        description: 'Lunch at Italian restaurant',
        date: '2024-01-15',
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() createExpenseDto: CreateExpenseDto) {
    return this.expenseService.create(createExpenseDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all expenses',
    description: 'Retrieve all expense records with optional filtering by category and date range'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'List of expenses retrieved successfully',
    schema: {
      example: {
        data: [
          {
            id: 1,
            amount: 25.50,
            category: 'food',
            description: 'Lunch at restaurant',
            date: '2024-01-15',
            createdAt: '2024-01-15T10:30:00Z',
            updatedAt: '2024-01-15T10:30:00Z'
          }
        ],
        total: 1
      }
    }
  })
  findAll(@Query() query: GetExpensesQueryDto) {
    return this.expenseService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ 
    summary: 'Get expense statistics',
    description: 'Get aggregated statistics including total expenses, monthly totals, and transaction counts'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistics retrieved successfully',
    schema: {
      example: {
        totalExpenses: 2450.00,
        monthlyExpenses: 680.50,
        transactionCount: 24
      }
    }
  })
  getStats() {
    return this.expenseService.getStats();
  }

  @Get('categories')
  @ApiOperation({ 
    summary: 'Get expense categories',
    description: 'Retrieve a list of available expense categories for categorizing your expenses'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Categories retrieved successfully',
    schema: {
      example: [
        'food',
        'transportation',
        'entertainment',
        'utilities',
        'rent'
      ]
    }
  })
  getCategories() {
    return this.expenseService.getCategories();
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get expense by ID',
    description: 'Retrieve detailed information about a specific expense by its ID'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Expense retrieved successfully',
    schema: {
      example: {
        id: 1,
        amount: 25.50,
        category: 'food',
        description: 'Lunch at Italian restaurant',
        date: '2024-01-15',
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Expense not found' })
  findOne(@Param('id') id: string) {
    return this.expenseService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Update an expense',
    description: 'Modify the details of an existing expense'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Expense updated successfully',
    schema: {
      example: {
        id: 1,
        amount: 30.00,
        category: 'food',
        description: 'Dinner at restaurant',
        date: '2024-01-16',
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'Expense not found' })
  update(@Param('id') id: string, @Body() updateExpenseDto: UpdateExpenseDto) {
    return this.expenseService.update(+id, updateExpenseDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Delete an expense',
    description: 'Remove an expense record from the system'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Expense deleted successfully'
  })
  @ApiResponse({ status: 404, description: 'Expense not found' })
  remove(@Param('id') id: string) {
    return this.expenseService.remove(+id);
  }
}
