import { APIRequestContext, expect } from '@playwright/test';

interface TodoResponse {
  id: number;
  content: string;
  date: string;
  completed: boolean;
}

interface Top3Response {
  id: number;
  todoId: number;
  rank: number;
  date: string;
}

interface ShareResponse {
  shareToken: string;
  date: string;
}

export class DataFactory {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  async createTodo(content: string, date: string): Promise<TodoResponse> {
    const res = await this.request.post(`${process.env.API_URL}/api/todos`, {
      headers: this.headers,
      data: { content, date },
    });
    expect(res.status()).toBe(201);
    return res.json();
  }

  async getTodos(date: string): Promise<TodoResponse[]> {
    const res = await this.request.get(`${process.env.API_URL}/api/todos`, {
      headers: this.headers,
      params: { date },
    });
    expect(res.status()).toBe(200);
    return res.json();
  }

  async deleteTodo(todoId: number): Promise<void> {
    await this.request.delete(`${process.env.API_URL}/api/todos/${todoId}`, {
      headers: this.headers,
    });
  }

  async cleanupTodos(todoIds: number[]): Promise<void> {
    await Promise.all(todoIds.map((id) => this.deleteTodo(id)));
  }

  async setTop3(todoIds: number[], date: string): Promise<Top3Response[]> {
    const res = await this.request.post(`${process.env.API_URL}/api/top3`, {
      headers: this.headers,
      data: { todoIds, date },
    });
    expect(res.status()).toBe(200);
    return res.json();
  }

  async createShare(date: string): Promise<ShareResponse> {
    const res = await this.request.post(`${process.env.API_URL}/api/shares`, {
      headers: this.headers,
      data: { date },
    });
    expect(res.status()).toBe(201);
    return res.json();
  }
}
