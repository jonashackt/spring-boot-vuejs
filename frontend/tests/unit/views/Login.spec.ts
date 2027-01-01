import { shallowMount } from '@vue/test-utils';
import Vuex from 'vuex';
import Login from '@/views/Login.vue';
import store from '@/store';
// the store imports the api module by relative path, so the mock has to name
// that same specifier: mocking only '@/api/backend-api' would leave the store
// holding the real module.
import api from '../../../src/api/backend-api';

jest.mock('../../../src/api/backend-api');

const mockedApi = api as jest.Mocked<typeof api>;

describe('Login.vue', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // a fresh store per test so the login state does not leak between them
    store.replaceState({
      loginSuccess: false,
      loginError: false,
      userName: null,
      userPass: null,
    });
  });

  // shallowMount needs the store registered as a plugin: passing it as an
  // option alone leaves this.$store undefined in the component
  function mountLogin() {
    return shallowMount(Login, {
      global: { plugins: [store] },
    });
  }

  it('shows the login form while not logged in', () => {
    const wrapper = mountLogin();
    expect(wrapper.find('h1').text()).toContain('Please login to get access!');
    expect(wrapper.find('input[placeholder="username"]').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').text()).toEqual('Login');
  });

  it('dispatches the login action with the typed credentials', async () => {
    mockedApi.getSecured.mockResolvedValue({ status: 200, data: 'ok' } as any);
    const wrapper = mountLogin();

    const dispatch = jest.spyOn(store, 'dispatch');

    await wrapper.find('input[placeholder="username"]').setValue('jonas');
    await wrapper.find('input[placeholder="password"]').setValue('secret');
    await wrapper.find('form').trigger('submit');
    await wrapper.vm.$nextTick();

    expect(dispatch).toHaveBeenCalledWith('login', { user: 'jonas', password: 'secret' });
  });

  it('calls the backend with the credentials through the store', async () => {
    mockedApi.getSecured.mockResolvedValue({ status: 200, data: 'ok' } as any);
    const wrapper = mountLogin();

    await wrapper.find('input[placeholder="username"]').setValue('jonas');
    await wrapper.find('input[placeholder="password"]').setValue('secret');
    await wrapper.find('form').trigger('submit');
    await wrapper.vm.$nextTick();

    expect(mockedApi.getSecured).toHaveBeenCalledWith('jonas', 'secret');
  });

  it('shows the error message when the credentials are rejected', async () => {
    mockedApi.getSecured.mockRejectedValue(new Error('401') as any);
    const wrapper = mountLogin();

    await wrapper.find('input[placeholder="username"]').setValue('jonas');
    await wrapper.find('input[placeholder="password"]').setValue('wrong');
    await wrapper.find('form').trigger('submit');
    // the store action wraps the call in a promise that rejects with a string,
    // so the component's catch runs one tick later than the submit
    await new Promise(resolve => setTimeout(resolve, 0));
    await wrapper.vm.$nextTick();

    expect((wrapper.vm as any).loginError).toEqual(true);
    expect((wrapper.vm as any).error).toEqual(true);
    // the v-if on loginError replaces the whole form, so the "Bad login
    // information" paragraph inside it is never rendered: only the error state
    // is observable here
    expect(wrapper.text()).toContain("You don't have rights here");
    expect(wrapper.find('p.error').exists()).toBe(false);
  });
});