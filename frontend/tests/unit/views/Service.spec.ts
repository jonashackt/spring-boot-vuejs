import { shallowMount } from '@vue/test-utils';
import Service from '@/views/Service.vue';
import api from '@/api/backend-api';

jest.mock('@/api/backend-api');

const mockedApi = api as jest.Mocked<typeof api>;

describe('Service.vue', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the heading and the call button', () => {
    const wrapper = shallowMount(Service);
    expect(wrapper.find('h1').text()).toEqual('HowTo call REST-Services:');
    expect(wrapper.find('button').text()).toContain('CALL Spring Boot REST backend service');
  });

  it('shows the backend response after a successful hello call', async () => {
    mockedApi.hello.mockResolvedValue({ data: 'Hello World' } as any);
    const wrapper = shallowMount(Service);

    await wrapper.find('button').trigger('click');
    await wrapper.vm.$nextTick();

    expect(mockedApi.hello).toHaveBeenCalled();
    expect(wrapper.find('h4').text()).toContain('Hello World');
  });

  it('collects the error instead of crashing when the backend call fails', async () => {
    mockedApi.hello.mockRejectedValue(new Error('backend down') as any);
    const wrapper = shallowMount(Service);

    await wrapper.find('button').trigger('click');
    await wrapper.vm.$nextTick();

    // the component pushes the error into state and leaves backendResponse empty
    expect((wrapper.vm as any).errors).toHaveLength(1);
    expect((wrapper.vm as any).backendResponse).toEqual('');
  });
});