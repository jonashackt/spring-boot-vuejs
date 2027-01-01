import { shallowMount } from '@vue/test-utils';
import User from '@/views/User.vue';
// the view imports the api module by relative path, so the mock has to name
// that same specifier: mocking only '@/api/backend-api' would leave the view
// holding the real module.
import api from '../../../src/api/backend-api';

jest.mock('../../../src/api/backend-api');

const mockedApi = api as jest.Mocked<typeof api>;

describe('User.vue', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sends the typed names to the backend and shows the returned id', async () => {
    mockedApi.createUser.mockResolvedValue({ data: 42 } as any);
    const wrapper = shallowMount(User);

    const inputs = wrapper.findAll('input');
    // no Array.prototype.at here: the frontend-maven-plugin builds with Node 15,
    // which has no .at(), and the wrapper type does not narrow the index access
    const firstName = inputs[0]!;
    const lastName = inputs[1]!;
    await firstName.setValue('Norbert');
    await lastName.setValue('Siegmund');
    await wrapper.find('button').trigger('click');
    await wrapper.vm.$nextTick();

    expect(mockedApi.createUser).toHaveBeenCalledWith('Norbert', 'Siegmund');
    expect(wrapper.text()).toContain('User created with Id: 42');
  });

  it('loads a user by id and shows the retrieved name', async () => {
    mockedApi.getUser.mockResolvedValue({
      data: { id: 7, firstName: 'Norbert', lastName: 'Siegmund' },
    } as any);
    const wrapper = shallowMount(User);

    // the retrieve button only appears once an id is known
    (wrapper.vm as any).user.id = 7;
    (wrapper.vm as any).showResponse = true;
    await wrapper.vm.$nextTick();

    await (wrapper.vm as any).retrieveUser();
    await wrapper.vm.$nextTick();

    expect(mockedApi.getUser).toHaveBeenCalledWith(7);
    expect(wrapper.text()).toContain('Retrieved User Norbert Siegmund');
  });

  it('collects the error when creating a user fails', async () => {
    mockedApi.createUser.mockRejectedValue(new Error('no backend') as any);
    const wrapper = shallowMount(User);

    await (wrapper.vm as any).createNewUser();
    await wrapper.vm.$nextTick();

    expect((wrapper.vm as any).errors).toHaveLength(1);
    expect((wrapper.vm as any).showResponse).toEqual(false);
  });
});