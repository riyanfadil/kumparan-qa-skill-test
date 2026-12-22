import { test, expect } from '@playwright/test';
import { GraphQLClient } from '../../src/api/graphql.client';

test.describe('GraphQL API Testing - GraphQLZero', () => {
  let gqlClient: GraphQLClient;

  test.beforeEach(async ({ request }) => {
    gqlClient = new GraphQLClient(request);
  });

  test('TC-API-01: Query single post by valid ID (Happy Path)', async () => {
    const query = `
      query GetPostById($id: ID!) {
        post(id: $id) {
          id
          title
          body
        }
      }
    `;

    const variables = { id: '1' };
    const { response, body } = await gqlClient.execute<{
      post: { id: string; title: string; body: string };
    }>(query, variables);

    // 1. Validate HTTP status
    expect(response.status()).toBe(200);

    // 2. Ensure no GraphQL errors
    expect(body.errors).toBeUndefined();

    // 3. Validate data structure & values
    expect(body.data).toBeDefined();
    expect(body.data?.post.id).toBe('1');
    expect(body.data?.post.title.length).toBeGreaterThan(0);
    expect(body.data?.post.body.length).toBeGreaterThan(0);
  });

  test('TC-API-02: Query paginated list of posts using variables', async () => {
    const query = `
      query GetPaginatedPosts($options: PageQueryOptions) {
        posts(options: $options) {
          data {
            id
            title
          }
          meta {
            totalCount
          }
        }
      }
    `;

    const variables = {
      options: {
        paginate: {
          page: 1,
          limit: 5,
        },
      },
    };

    const { response, body } = await gqlClient.execute<{
      posts: {
        data: Array<{ id: string; title: string }>;
        meta: { totalCount: number };
      };
    }>(query, variables);

    expect(response.status()).toBe(200);
    expect(body.errors).toBeUndefined();
    expect(body.data?.posts.data).toHaveLength(5);
    expect(body.data?.posts.meta.totalCount).toBeGreaterThan(5);
  });

  test('TC-API-03: Query user details with nested posts (Relational Data)', async () => {
    const query = `
      query GetUserWithPosts($id: ID!) {
        user(id: $id) {
          id
          name
          email
          posts {
            data {
              id
              title
            }
          }
        }
      }
    `;

    const variables = { id: '1' };
    const { response, body } = await gqlClient.execute<{
      user: {
        id: string;
        name: string;
        email: string;
        posts: { data: Array<{ id: string; title: string }> };
      };
    }>(query, variables);

    expect(response.status()).toBe(200);
    expect(body.errors).toBeUndefined();
    expect(body.data?.user.id).toBe('1');
    expect(body.data?.user.email).toContain('@');
    expect(body.data?.user.posts.data.length).toBeGreaterThan(0);
  });

  test('TC-API-04: Query album photos filtered by limit (Happy Path)', async () => {
    const query = `
      query GetAlbumPhotos($id: ID!, $options: PageQueryOptions) {
        album(id: $id) {
          id
          title
          photos(options: $options) {
            data {
              id
              title
              url
            }
          }
        }
      }
    `;

    const variables = {
      id: '1',
      options: { paginate: { page: 1, limit: 3 } },
    };

    const { response, body } = await gqlClient.execute<{
      album: {
        id: string;
        title: string;
        photos: { data: Array<{ id: string; title: string; url: string }> };
      };
    }>(query, variables);

    expect(response.status()).toBe(200);
    expect(body.errors).toBeUndefined();
    expect(body.data?.album.id).toBe('1');
    expect(body.data?.album.photos.data).toHaveLength(3);
    expect(body.data?.album.photos.data[0].url).toMatch(/^https?:\/\//);
  });

  test('TC-API-05: Negative - Query non-existent post ID returns null fields', async () => {
    const query = `
      query GetNonExistentPost($id: ID!) {
        post(id: $id) {
          id
          title
        }
      }
    `;

    const variables = { id: '999999' };
    const { response, body } = await gqlClient.execute<{
      post: { id: string | null; title: string | null } | null;
    }>(query, variables);

    // GraphQLZero tetap mengembalikan HTTP 200 dengan id/title null saat data tidak ditemukan
    expect(response.status()).toBe(200);
    expect(body.errors).toBeUndefined();
    expect(body.data?.post?.id).toBeNull();
    expect(body.data?.post?.title).toBeNull();
  });

  test('TC-API-06: Negative - Missing required variable returns GraphQL errors', async () => {
    const query = `
      query GetPostWithoutVariable($id: ID!) {
        post(id: $id) {
          id
          title
        }
      }
    `;

    // Sengaja kirim object variables kosong padahal $id bertipe ID! (required)
    const { response, body } = await gqlClient.execute(query, {});

    // Server GraphQL menolak dengan HTTP 400 atau 200 yang memuat array errors
    expect([200, 400]).toContain(response.status());
    expect(body.errors).toBeDefined();
    expect(body.errors!.length).toBeGreaterThan(0);
    expect(body.errors![0].message).toContain('$id');
  });

  test('TC-API-07: Bonus Mutation - Create a new post using variables', async () => {
    const mutation = `
      mutation CreatePost($input: CreatePostInput!) {
        createPost(input: $input) {
          id
          title
          body
        }
      }
    `;

    const variables = {
      input: {
        title: 'QA Automation Engineer Test Post',
        body: 'Created via Playwright APIRequestContext with GraphQL variables.',
      },
    };

    const { response, body } = await gqlClient.execute<{
      createPost: { id: string; title: string; body: string };
    }>(mutation, variables);

    expect(response.status()).toBe(200);
    expect(body.errors).toBeUndefined();
    expect(body.data?.createPost.id).toBeTruthy();
    expect(body.data?.createPost.title).toBe(variables.input.title);
    expect(body.data?.createPost.body).toBe(variables.input.body);
  });
});