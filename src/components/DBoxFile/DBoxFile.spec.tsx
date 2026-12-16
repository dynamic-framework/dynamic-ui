import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import DBoxFile from './DBoxFile';
import { DContextProvider } from '../../contexts';

it('should render base box file', () => {
  const props = {
    text: 'Upload your file here',
  };

  const { container } = render(
    <DBoxFile
      accept={{
        'image/*': ['.png', '.jpg', '.jpeg', '.svg'],
      }}
    >
      {props.text}
    </DBoxFile>,
  );

  const boxFile = container.querySelector('.d-box-file');
  const dropzone = container.querySelector('.d-box-file-dropzone');
  const input = container.querySelector('input[type="file"]');
  const icon = container.querySelector('.d-icon');
  const content = container.querySelector('.d-box-content');

  expect(boxFile).toBeInTheDocument();
  expect(dropzone).toBeInTheDocument();
  expect(input).toHaveAttribute('accept', 'image/*,.png,.jpg,.jpeg,.svg');
  expect(icon).toBeInTheDocument();
  expect(icon?.querySelector('svg')).toBeInTheDocument();
  expect(content).toHaveTextContent('Upload your file here');
});

it('falls back to context icon configuration when no icon family props are provided', () => {
  const { container } = render(
    <DContextProvider
      icon={{
        familyClass: 'material-symbols-outlined',
        familyPrefix: '',
        materialStyle: true,
      }}
    >
      <DBoxFile
        icon="upload"
        accept={{
          'image/*': ['.png', '.jpg', '.jpeg', '.svg'],
        }}
      />
    </DContextProvider>,
  );

  const icon = container.querySelector('.d-icon');
  expect(icon?.className).toContain('material-symbols-outlined');
  expect(icon).toHaveTextContent('upload');
  expect(icon?.tagName).toBe('I');
});

it('prioritizes local icon family props over context configuration', () => {
  const { container } = render(
    <DContextProvider
      icon={{
        familyClass: 'material-symbols-outlined',
        familyPrefix: '',
        materialStyle: true,
      }}
    >
      <DBoxFile
        icon="Upload"
        iconMaterialStyle={false}
        iconFamilyClass="bi"
        iconFamilyPrefix="bi-"
        accept={{
          'image/*': ['.png', '.jpg', '.jpeg', '.svg'],
        }}
      />
    </DContextProvider>,
  );

  const icon = container.querySelector('.d-icon');
  expect(icon?.className).not.toContain('material-symbols-outlined');
  expect(icon?.querySelector('svg')).toBeInTheDocument();
});

describe('preload value', () => {
  const fetchMock = jest.fn(() => Promise.resolve({
    ok: true,
    status: 200,
    blob: () => Promise.resolve(new Blob(['img'], { type: 'image/png' })),
  }));
  const originalFetch = global.fetch;

  beforeEach(() => {
    fetchMock.mockClear();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('fetches once when value and onLoad are passed inline', async () => {
    function Wrapper() {
      const [loaded, setLoaded] = useState<File[]>([]);
      return (
        <>
          <DBoxFile
            accept={{}}
            value={['https://example.com/image.png']}
            onLoad={(files) => setLoaded(files)}
          />
          <p>{loaded.map((file) => file.name).join(',')}</p>
        </>
      );
    }

    render(<Wrapper />);

    expect(await screen.findByText('image.png')).toBeInTheDocument();
    // Let any re-triggered effect run before asserting
    await new Promise((resolve) => { setTimeout(resolve, 50); });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('refetches when the URLs change', async () => {
    const { rerender } = render(
      <DBoxFile accept={{}} value={['https://example.com/a.png']} />,
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    rerender(<DBoxFile accept={{}} value={['https://example.com/b.png']} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock).toHaveBeenLastCalledWith('https://example.com/b.png');
  });
});
