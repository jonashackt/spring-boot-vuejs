import axios from 'axios';

// The api module is what the views call, and the axios instance inside it is
// what a dependency bump changes the most: the config keys, the path segments
// and the way credentials are passed. These tests pin that contract.
//
// The module builds its instance once, at import time, and Jest keeps it in the
// module registry: jest.resetModules() would drop the axios mock and the module
// would build its instance from the real axios. So the mock is installed before
// the module is loaded once, and every test shares that single instance.
jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

const instance = { get: jest.fn(), post: jest.fn() };
// the config the module passes to axios.create(), captured once: the call
// record is cleared by clearAllMocks() in beforeEach
let createConfig: Record<string, unknown>;
mockedAxios.create.mockImplementation(((config: Record<string, unknown>) => {
  createConfig = config;
  return instance;
}) as any);

// loaded after the mock above is in place
// eslint-disable-next-line @typescript-eslint/no-var-requires
const api = require('@/api/backend-api').default;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('backend-api', () => {
  it('creates the axios instance against /api with a timeout and json content type', () => {
    expect(createConfig).toEqual(
      expect.objectContaining({
        baseURL: '/api',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    expect(createConfig).toHaveProperty('timeout', 1000);
  });

  it('requests the hello endpoint', async () => {
    instance.get.mockResolvedValue({ data: 'Hello World' });

    const response = await api.hello();

    expect(instance.get).toHaveBeenCalledWith('/hello');
    expect(response.data).toEqual('Hello World');
  });

  it('sends the user id as the path segment when retrieving a user', async () => {
    instance.get.mockResolvedValue({ data: { id: 3 } });

    await api.getUser(3);

    expect(instance.get).toHaveBeenCalledWith('/user/3');
  });

  it('posts the names as path segments when creating a user', async () => {
    instance.post.mockResolvedValue({ data: 9 });

    await api.createUser('Norbert', 'Siegmund');

    expect(instance.post).toHaveBeenCalledWith('/user/Norbert/Siegmund');
  });

  it('passes the credentials as basic auth when logging in', async () => {
    instance.get.mockResolvedValue({ status: 200, data: 'ok' });

    await api.getSecured('jonas', 'secret');

    expect(instance.get).toHaveBeenCalledWith('/secured/', {
      auth: { username: 'jonas', password: 'secret' },
    });
  });
});