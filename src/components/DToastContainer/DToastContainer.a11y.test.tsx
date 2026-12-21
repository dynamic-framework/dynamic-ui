import { act, render } from '@testing-library/react';

import axe from '../../../tests/a11y/axeHelper';
import DToast from '../DToast/DToast';
import dToast from './dToast';
import toastStore from './toastStore';
import DToastContainer from './DToastContainer';

describe('<DToastContainer /> a11y', () => {
  afterEach(() => {
    act(() => {
      toastStore.remove();
    });
  });

  it('should have no violations with default props', async () => {
    const { baseElement } = render(<DToastContainer />);

    const results = await axe(baseElement);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations with reversed order and custom position', async () => {
    const { baseElement } = render(
      <DToastContainer position="top-right" reverseOrder />,
    );

    const results = await axe(baseElement);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations with a custom containerClassName and gutter', async () => {
    const { baseElement } = render(
      <DToastContainer containerClassName="custom-toast-container" gutter={16} />,
    );

    const results = await axe(baseElement);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations with a live toast', async () => {
    const { baseElement } = render(<DToastContainer position="top-right" />);

    act(() => {
      dToast.custom(({ id }) => (
        <DToast role="status" className="show">
          <DToast.Body>
            <p className="toast-title">Transfer sent</p>
            <button
              type="button"
              className="d-close"
              aria-label="Close"
              onClick={() => dToast.dismiss(id)}
            >
              x
            </button>
          </DToast.Body>
        </DToast>
      ), { duration: Infinity });
    });

    const results = await axe(baseElement);
    expect(results).toHaveNoViolations();
  });
});
