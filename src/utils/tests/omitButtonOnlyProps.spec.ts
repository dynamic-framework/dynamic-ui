import omitButtonOnlyProps from '../omitButtonOnlyProps';

describe('omitButtonOnlyProps', () => {
  it('should keep the global attributes, the aria-* ones and the handlers', () => {
    const onFocus = () => {};

    expect(omitButtonOnlyProps({
      id: 'go',
      title: 'Go to the detail',
      tabIndex: 0,
      'aria-describedby': 'note',
      'data-testid': 'go',
      onFocus,
    })).toEqual({
      id: 'go',
      title: 'Go to the detail',
      tabIndex: 0,
      'aria-describedby': 'note',
      'data-testid': 'go',
      onFocus,
    });
  });

  it('should drop the attributes that only mean something on a button', () => {
    expect(omitButtonOnlyProps({
      disabled: true,
      form: 'checkout',
      formAction: '/pay',
      formEncType: 'multipart/form-data',
      formMethod: 'post',
      formNoValidate: true,
      formTarget: '_blank',
      name: 'action',
      type: 'submit',
      value: 'pay',
    })).toEqual({});
  });

  it('should keep an explicit undefined, which React reads as "not set"', () => {
    // Dropping the key instead would let a later spread win, changing which
    // value reaches the DOM.
    expect(omitButtonOnlyProps({ title: undefined })).toEqual({ title: undefined });
  });

  it('should return an empty object for empty props', () => {
    expect(omitButtonOnlyProps({})).toEqual({});
  });
});
