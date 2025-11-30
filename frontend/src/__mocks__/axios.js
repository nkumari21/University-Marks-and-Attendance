const mockAxios = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  interceptors: {
    request: { use: jest.fn() },
    response: { use: jest.fn() },
  },
  create: jest.fn(function () {
    return mockAxios; // return same mocked instance
  }),
};

export default mockAxios;
