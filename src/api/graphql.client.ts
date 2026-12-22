import { APIRequestContext, APIResponse } from '@playwright/test';

export interface GraphQLResponse<T = any> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: Array<string | number>;
    extensions?: Record<string, any>;
  }>;
}

export class GraphQLClient {
  private readonly endpoint = 'https://graphqlzero.almansi.me/api';

  constructor(private readonly request: APIRequestContext) {}

  async execute<T = any>(
    query: string,
    variables: Record<string, any> = {}
  ): Promise<{ response: APIResponse; body: GraphQLResponse<T> }> {
    const response = await this.request.post(this.endpoint, {
      headers: {
        'Content-Type': 'application/json',
      },
      data: {
        query,
        variables,
      },
    });

    const body: GraphQLResponse<T> = await response.json();
    return { response, body };
  }
}