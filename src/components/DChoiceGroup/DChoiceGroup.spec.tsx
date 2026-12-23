/// <reference types="@testing-library/jest-dom" />

import { useState } from 'react';
import {
  act, cleanup, fireEvent, render, screen,
} from '@testing-library/react';

import DChoiceGroup from '.';
import { DChoiceGroup as DChoiceGroupFromEntry } from '../..';

import type { DChoiceGroupProps } from '.';

const MATERIALS = [
  { value: 'synthetic', label: 'Synthetic' },
  { value: 'wool', label: 'Wool' },
  { value: 'cotton', label: 'Cotton' },
];

/** Native validation only means something inside a form, so render one. */
const inForm = (ui: React.ReactNode) => {
  const { container, rerender } = render(<form>{ui}</form>);
  return {
    form: container.querySelector('form') as HTMLFormElement,
    rerender: (next: React.ReactNode) => rerender(<form>{next}</form>),
  };
};

describe('<DChoiceGroup ariaLabel="Main material" />', () => {
  describe('Rendering', () => {
    /**
     * The whole premise: it looks like buttons, so the test that matters is
     * that it is NOT buttons. Radios bring the group semantics, the arrow-key
     * movement and the form value for free.
     */
    it('should render radios, not buttons', () => {
      render(<DChoiceGroup options={MATERIALS} label="Main material" />);

      expect(screen.getAllByRole('radio')).toHaveLength(3);
      expect(screen.queryAllByRole('button')).toHaveLength(0);
    });

    it('should render checkboxes when multiple', () => {
      render(<DChoiceGroup multiple options={MATERIALS} label="Main material" />);

      expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    });

    it('should put every input in the same group', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} name="material" />);

      screen.getAllByRole('radio').forEach((input) => {
        expect(input).toHaveAttribute('name', 'material');
      });
    });

    it('should generate a name when none is given, so a group still groups', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} />);
      const names = screen.getAllByRole('radio').map((input) => input.getAttribute('name'));

      expect(new Set(names).size).toBe(1);
      expect(names[0]).toBeTruthy();
    });

    it('should be reachable from the public entry point', () => {
      expect(DChoiceGroupFromEntry).toBe(DChoiceGroup);

      render(<DChoiceGroupFromEntry options={MATERIALS} label="Main material" />);

      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should bind each label to its own input', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} />);

      // Clicking the label is the only way a pointer reaches the input, which
      // is clipped out of sight.
      fireEvent.click(screen.getByText('Wool'));

      expect(screen.getByRole('radio', { name: 'Wool' })).toBeChecked();
    });
  });

  describe('Selection', () => {
    it('should keep one choice at a time', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} defaultValue="wool" />);

      fireEvent.click(screen.getByRole('radio', { name: 'Cotton' }));

      expect(screen.getByRole('radio', { name: 'Cotton' })).toBeChecked();
      expect(screen.getByRole('radio', { name: 'Wool' })).not.toBeChecked();
    });

    it('should accumulate choices when multiple', () => {
      render(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} defaultValue={['wool']} />);

      fireEvent.click(screen.getByRole('checkbox', { name: 'Cotton' }));

      expect(screen.getByRole('checkbox', { name: 'Wool' })).toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'Cotton' })).toBeChecked();
    });

    it('should drop a choice that is clicked again when multiple', () => {
      render(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} defaultValue={['wool', 'cotton']} />);

      fireEvent.click(screen.getByRole('checkbox', { name: 'Wool' }));

      expect(screen.getByRole('checkbox', { name: 'Wool' })).not.toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'Cotton' })).toBeChecked();
    });

    it('should start with nothing chosen', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} />);

      screen.getAllByRole('radio').forEach((input) => expect(input).not.toBeChecked());
    });
  });

  describe('Callbacks', () => {
    it('should report a single choice as a string', () => {
      const onChange = jest.fn();
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} onChange={onChange} />);

      fireEvent.click(screen.getByRole('radio', { name: 'Cotton' }));

      expect(onChange).toHaveBeenCalledWith('cotton');
    });

    it('should report multiple choices as an array', () => {
      const onChange = jest.fn();
      render(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} defaultValue={['wool']} onChange={onChange} />);

      fireEvent.click(screen.getByRole('checkbox', { name: 'Cotton' }));

      expect(onChange).toHaveBeenCalledWith(['wool', 'cotton']);
    });
  });

  describe('Controlled and uncontrolled', () => {
    it('should follow the consumer when controlled', () => {
      function Controlled() {
        const [material, setMaterial] = useState('wool');
        return (
          <>
            <DChoiceGroup ariaLabel="Main material" options={MATERIALS} value={material} onChange={setMaterial} />
            <button type="button" onClick={() => setMaterial('synthetic')}>reset</button>
          </>
        );
      }
      render(<Controlled />);

      fireEvent.click(screen.getByText('reset'));

      expect(screen.getByRole('radio', { name: 'Synthetic' })).toBeChecked();
    });

    it('should keep its own state when uncontrolled', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} defaultValue="wool" />);

      fireEvent.click(screen.getByRole('radio', { name: 'Synthetic' }));

      expect(screen.getByRole('radio', { name: 'Synthetic' })).toBeChecked();
    });
  });

  describe('Size', () => {
    /**
     * The regular size is the absence of a modifier, not a value you can ask
     * for — there is no `md`, so there is no `.d-choice-group-md` either.
     */
    it('should carry no size modifier when none is given', () => {
      const { container } = render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} />);
      const classes = [...(container.querySelector('.d-choice-group')?.classList ?? [])];

      expect(classes.filter((name) => /^d-choice-group-(sm|md|lg)$/.test(name))).toEqual([]);
    });

    it.each(['sm', 'lg'] as const)('should apply the %s modifier', (size) => {
      const { container } = render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} size={size} />);

      expect(container.querySelector('.d-choice-group')).toHaveClass(`d-choice-group-${size}`);
    });

    /**
     * jsdom reports no breakpoint variables, so `useResponsiveProp` resolves to
     * `undefined` and the group falls back to the regular size rather than
     * applying a modifier built out of it.
     */
    it('should survive a responsive size with no breakpoints available', () => {
      const { container } = render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} size={{ xs: 'sm', lg: 'lg' }} />);
      const group = container.querySelector('.d-choice-group');

      expect(group).not.toHaveClass('d-choice-group-undefined');
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });
  });

  describe('Colour', () => {
    it('should default to primary', () => {
      const { container } = render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} />);

      expect(container.querySelector('.d-choice-group')).toHaveClass('d-choice-group-primary');
    });

    it('should take the colour it is given', () => {
      const { container } = render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} color="secondary" />);

      expect(container.querySelector('.d-choice-group')).toHaveClass('d-choice-group-secondary');
    });
  });

  describe('Disabled', () => {
    /** A disabled fieldset disables its controls natively. */
    it('should disable every option when the group is disabled', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} disabled />);

      screen.getAllByRole('radio').forEach((input) => expect(input).toBeDisabled());
    });

    it('should disable a single option', () => {
      render(
        <DChoiceGroup
          ariaLabel="Main material"
          options={[...MATERIALS, { value: 'silk', label: 'Silk', disabled: true }]}
        />,
      );

      expect(screen.getByRole('radio', { name: 'Silk' })).toBeDisabled();
      expect(screen.getByRole('radio', { name: 'Wool' })).toBeEnabled();
    });

    it('should leave the rest of the group usable', () => {
      render(
        <DChoiceGroup
          ariaLabel="Main material"
          options={[
            { value: 'synthetic', label: 'Synthetic' },
            { value: 'wool', label: 'Wool' },
            { value: 'cotton', label: 'Cotton', disabled: true },
          ]}
        />,
      );

      fireEvent.click(screen.getByRole('radio', { name: 'Synthetic' }));

      expect(screen.getByRole('radio', { name: 'Synthetic' })).toBeChecked();
    });

    /**
     * A disabled option that is the chosen one still reads as chosen, and is
     * not quietly dropped from the component's own state on mount.
     *
     * That is as far as it goes: it is not the submitted value, and in a radio
     * group it does not survive another pick. See `and native submission`.
     */
    it('should keep a disabled option selected', () => {
      const onChange = jest.fn();
      render(
        <DChoiceGroup
          ariaLabel="Main material"
          defaultValue="cotton"
          onChange={onChange}
          options={[
            { value: 'synthetic', label: 'Synthetic' },
            { value: 'wool', label: 'Wool' },
            { value: 'cotton', label: 'Cotton', disabled: true },
          ]}
        />,
      );

      expect(screen.getByRole('radio', { name: 'Cotton' })).toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should ignore a click on a disabled option', () => {
      const onChange = jest.fn();
      render(
        <DChoiceGroup
          ariaLabel="Main material"
          defaultValue="wool"
          onChange={onChange}
          options={[
            { value: 'synthetic', label: 'Synthetic' },
            { value: 'wool', label: 'Wool' },
            { value: 'cotton', label: 'Cotton', disabled: true },
          ]}
        />,
      );

      fireEvent.click(screen.getByText('Cotton'));

      expect(screen.getByRole('radio', { name: 'Wool' })).toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should keep disabled checkboxes selected when multiple', () => {
      render(
        <DChoiceGroup
          ariaLabel="Main material"
          multiple
          defaultValue={['m', 'l']}
          options={[
            { value: 's', label: 'S', disabled: true },
            { value: 'm', label: 'M', disabled: true },
            { value: 'l', label: 'L' },
          ]}
        />,
      );

      expect(screen.getByRole('checkbox', { name: 'M' })).toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'S' })).not.toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'L' })).toBeChecked();
    });

    /**
     * What `disabled` costs on the wire, which is the part a reader cannot see.
     *
     * A disabled control is not a *successful* control, so the browser leaves
     * it out of the form data — being the checked one changes nothing. The
     * docs used to call a disabled selected option a locked value that is
     * still submitted; it is neither, and these pin both halves.
     */
    describe('and native submission', () => {
      const LOCKABLE = [
        { value: 'synthetic', label: 'Synthetic' },
        { value: 'wool', label: 'Wool' },
        { value: 'cotton', label: 'Cotton' },
      ];
      const submitted = (form: HTMLFormElement) => [...new FormData(form).entries()];

      it('should leave a disabled selected option out of the form data', () => {
        const { form } = inForm(
          <DChoiceGroup
            ariaLabel="Main material"
            name="material"
            defaultValue="cotton"
            options={[...LOCKABLE.slice(0, 2), { ...LOCKABLE[2], disabled: true }]}
          />,
        );

        expect(screen.getByRole('radio', { name: 'Cotton' })).toBeChecked();
        expect(submitted(form)).toEqual([]);
      });

      /* A radio group holds one value, and a disabled member does not keep it. */
      it('should lose a disabled radio selection when another option is picked', () => {
        const { form } = inForm(
          <DChoiceGroup
            ariaLabel="Main material"
            name="material"
            defaultValue="cotton"
            options={[...LOCKABLE.slice(0, 2), { ...LOCKABLE[2], disabled: true }]}
          />,
        );

        fireEvent.click(screen.getByRole('radio', { name: 'Wool' }));

        expect(screen.getByRole('radio', { name: 'Cotton' })).not.toBeChecked();
        expect(submitted(form)).toEqual([['material', 'wool']]);
      });

      /* A checkbox is its own control, so it keeps the tick — and still does
         not submit with it. */
      it('should keep a disabled box ticked and still not submit it', () => {
        const { form } = inForm(
          <DChoiceGroup
            multiple
            ariaLabel="Main material"
            name="material"
            defaultValue={['cotton']}
            options={[...LOCKABLE.slice(0, 2), { ...LOCKABLE[2], disabled: true }]}
          />,
        );

        fireEvent.click(screen.getByRole('checkbox', { name: 'Wool' }));

        expect(screen.getByRole('checkbox', { name: 'Cotton' })).toBeChecked();
        expect(submitted(form)).toEqual([['material', 'wool']]);
      });

      /* The shape the docs now recommend: lock by disabling the OTHERS. */
      it('should submit a value locked by disabling the other options', () => {
        const { form } = inForm(
          <DChoiceGroup
            ariaLabel="Main material"
            name="material"
            defaultValue="cotton"
            options={[
              { ...LOCKABLE[0], disabled: true },
              { ...LOCKABLE[1], disabled: true },
              LOCKABLE[2],
            ]}
          />,
        );

        expect(submitted(form)).toEqual([['material', 'cotton']]);

        /* Through the label, which is the only part a reader can reach. */
        fireEvent.click(screen.getByText('Wool'));

        expect(submitted(form)).toEqual([['material', 'cotton']]);
      });

      /* A disabled fieldset bars everything inside it, selection included. */
      it('should submit nothing when the whole group is disabled', () => {
        const { form } = inForm(
          <DChoiceGroup
            ariaLabel="Main material"
            name="material"
            defaultValue="cotton"
            options={LOCKABLE}
            disabled
          />,
        );

        expect(screen.getByRole('radio', { name: 'Cotton' })).toBeChecked();
        expect(submitted(form)).toEqual([]);
      });
    });
  });

  describe('Form state', () => {
    it('should mark the group invalid', () => {
      const { container } = render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} invalid />);

      expect(container.querySelector('.d-choice-group')).toHaveAttribute('data-invalid');
      screen.getAllByRole('radio').forEach((input) => {
        expect(input).toHaveAttribute('aria-invalid', 'true');
      });
    });

    it('should require a radio group through its inputs', () => {
      render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} required />);

      screen.getAllByRole('radio').forEach((input) => expect(input).toBeRequired());
    });

    /**
     * `required` on each checkbox would demand that every box be ticked, which
     * is never what a required group means.
     */
    it('should not require every checkbox when multiple', () => {
      render(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} required />);

      screen.getAllByRole('checkbox').forEach((input) => expect(input).not.toBeRequired());
    });

    /**
     * ...but it must still be required. Without the group-level constraint an
     * empty multi-select passes native validation and the form submits with
     * nothing chosen, which is the combination silently doing nothing.
     */
    it('should block an empty required multi-select', () => {
      const { form } = inForm(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} required />);

      expect(form.checkValidity()).toBe(false);
    });

    /**
     * A disabled tick is not an answer.
     *
     * It is barred from constraint validation and left out of the form data,
     * so counting it would let a required group submit with nothing the server
     * will ever see — the group looks answered on screen and arrives empty.
     */
    it('should not let a disabled tick satisfy a required multi-select', () => {
      const { form } = inForm(
        <DChoiceGroup
          ariaLabel="Main material"
          multiple
          required
          defaultValue={['cotton']}
          options={[
            { value: 'synthetic', label: 'Synthetic' },
            { value: 'wool', label: 'Wool' },
            { value: 'cotton', label: 'Cotton', disabled: true },
          ]}
        />,
      );

      expect(screen.getByRole('checkbox', { name: 'Cotton' })).toBeChecked();
      expect([...new FormData(form).entries()]).toEqual([]);
      expect(form.checkValidity()).toBe(false);
    });

    it('should release the constraint once something is chosen', () => {
      const { form } = inForm(
        <DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} required defaultValue={['wool']} />,
      );

      expect(form.checkValidity()).toBe(true);
    });

    it('should carry the constraint on an option that can hold it', () => {
      const { container } = render(
        <DChoiceGroup
          ariaLabel="Main material"
          multiple
          required
          options={[
            { value: 'synthetic', label: 'Synthetic', disabled: true },
            { value: 'wool', label: 'Wool' },
            { value: 'cotton', label: 'Cotton' },
          ]}
        />,
      );

      // A disabled control is barred from constraint validation, so hanging
      // the group's only constraint on the first option would drop it.
      const inputs = [...container.querySelectorAll('input')];
      expect(inputs[0].validity.customError).toBe(false);
      expect(inputs[1].validity.customError).toBe(true);
    });

    it('should use the message it is given', () => {
      const { container } = render(
        <DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} required requiredMessage="Pick a material" />,
      );

      expect((container.querySelector('input') as HTMLInputElement).validationMessage)
        .toBe('Pick a material');
    });

    it('should not constrain a multi-select that is not required', () => {
      const { form } = inForm(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} />);

      expect(form.checkValidity()).toBe(true);
    });

    /** A disabled group cannot be filled in, so it must not block the form. */
    it('should not block the form when the group is disabled', () => {
      const { form } = inForm(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} required disabled />);

      expect(form.checkValidity()).toBe(true);
    });

    /**
     * The constraint lives on one particular input, so anything that changes
     * WHICH input that is has to be accounted for. These three transitions all
     * end with the form in the wrong state if the effect only watches the
     * selection.
     */
    describe('when the options change under it', () => {
      const PAIR = [
        { value: 'synthetic', label: 'Synthetic' },
        { value: 'wool', label: 'Wool' },
      ];

      it('should keep blocking when the constraint moves to another option', () => {
        const { form, rerender } = inForm(
          <DChoiceGroup ariaLabel="Main material" multiple required options={PAIR} />,
        );
        expect(form.checkValidity()).toBe(false);

        rerender(<DChoiceGroup
          ariaLabel="Main material"
          multiple
          required
          options={[{ value: 'linen', label: 'Linen' }, { value: 'denim', label: 'Denim' }]}
        />);

        expect(form.checkValidity()).toBe(false);
      });

      /**
       * Prepending an option hands the constraint to the newcomer while the
       * previous holder stays rendered AND enabled — so if it keeps the error
       * it was given, nothing can ever clear it and the form is blocked for
       * good.
       *
       * The enabled part is what makes this the real test: a disabled control
       * is barred from constraint validation, so a stale error on one would
       * hide the bug rather than expose it.
       */
      it('should not leave the error behind on the option it left', () => {
        const { form, rerender } = inForm(
          <DChoiceGroup ariaLabel="Main material" multiple required options={[PAIR[1]]} />,
        );
        expect(form.checkValidity()).toBe(false);

        rerender(<DChoiceGroup
          ariaLabel="Main material"
          multiple
          required
          value={['wool']}
          onChange={() => {}}
          options={[{ value: 'linen', label: 'Linen' }, PAIR[1]]}
        />);

        const inputs = [...form.querySelectorAll('input')];
        expect(inputs.every((input) => !input.disabled)).toBe(true);
        expect(form.checkValidity()).toBe(true);
      });

      /**
       * A value that no longer matches any rendered option is not a selection.
       * Counting it as one lets a group that looks empty submit.
       */
      it('should block again when the chosen option is taken away', () => {
        const { form, rerender } = inForm(
          <DChoiceGroup
            ariaLabel="Main material"
            multiple
            required
            value={['wool']}
            onChange={() => {}}
            options={PAIR}
          />,
        );
        expect(form.checkValidity()).toBe(true);

        rerender(<DChoiceGroup
          ariaLabel="Main material"
          multiple
          required
          value={['wool']}
          onChange={() => {}}
          options={[PAIR[0]]}
        />);

        expect(form.checkValidity()).toBe(false);
      });

      /** Nothing can hold the constraint, so it must not block the form. */
      it('should stop blocking when every option becomes disabled', () => {
        const { form, rerender } = inForm(
          <DChoiceGroup ariaLabel="Main material" multiple required options={PAIR} />,
        );
        expect(form.checkValidity()).toBe(false);

        rerender(<DChoiceGroup
          ariaLabel="Main material"
          multiple
          required
          options={PAIR.map((option) => ({ ...option, disabled: true }))}
        />);

        expect(form.checkValidity()).toBe(true);
      });
    });

    it('should describe the group with its hint', () => {
      const { container } = render(
        <DChoiceGroup options={MATERIALS} label="Main material" hint="Pick the dominant one" />,
      );
      const group = container.querySelector('.d-choice-group');
      const hint = container.querySelector('.d-choice-group-hint');

      expect(group).toHaveAttribute('aria-describedby', hint?.id);
      expect(hint).toHaveTextContent('Pick the dominant one');
    });
  });

  /**
   * A native form reset restores the inputs to the `defaultChecked` React
   * wrote at mount, but fires no `change` — so without handling it the state
   * and the DOM walk away from each other, quietly.
   */
  describe('Form reset', () => {
    /** The reset defers its work a microtask, so let it run. */
    /*
     * A whole task, not a microtask.
     *
     * The component defers its reset work with `setTimeout` because a
     * microtask is not late enough on the path a reader takes — see the long
     * note in the component. `await Promise.resolve()` here would flush only
     * microtasks and leave that work pending, so every assertion below would
     * read the pre-reset state.
     */
    const settle = () => act(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 0); });
    });

    /**
     * `form.reset()` runs the same event and the same restore algorithm as
     * activating a reset button — but NOT in the same order, and the
     * difference is exactly what hid a bug here.
     *
     * A user's click fires the event, empties the stack (so queued microtasks
     * run) and only then restores the controls. `form.reset()` is called from
     * script, so the stack stays busy and the restore happens first. Anything
     * that depends on seeing restored inputs therefore looks fine from here
     * and breaks in a browser.
     *
     * The raw `<button type="reset">` that would reproduce the real order is
     * rejected by the lint config, and `fireEvent.click` on one would not
     * reproduce it anyway: it dispatches from the test's own stack. The
     * ordering is pinned by `restores the controls after the microtask`
     * below instead.
     */
    const withReset = (ui: React.ReactNode) => {
      const { container } = render(<form>{ui}</form>);
      return container.querySelector('form') as HTMLFormElement;
    };
    const chosen = (role: 'radio' | 'checkbox' = 'radio') => screen
      .getAllByRole<HTMLInputElement>(role)
      .filter((input) => input.checked)
      .map((input) => input.value);

    /**
     * The ordering the bug lived in, reproduced by hand.
     *
     * `form.reset()` restores the controls before any queued microtask runs,
     * so no test written against it can see this. A reader's click runs them
     * the other way round, and the three steps below are that order:
     *
     *   1. the browser fires `reset`
     *   2. the stack empties, so queued microtasks run
     *   3. ONLY NOW are the controls restored
     *
     * Deferred by a microtask, the group's re-render happens at step 2 and
     * step 3 paints over it: the controlled value is still `wool` while the
     * DOM shows `cotton`, until something unrelated re-renders. Deferred by a
     * task, the work lands after step 3 and the DOM is put back.
     */
    it('should survive a reset that restores the controls after the microtask', async () => {
      function Host() {
        const [value, setValue] = useState('cotton');
        return (
          <form>
            <DChoiceGroup
              ariaLabel="Main material"
              options={MATERIALS}
              value={value}
              onChange={setValue}
            />
          </form>
        );
      }
      const { container } = render(<Host />);
      fireEvent.click(screen.getByRole('radio', { name: 'Wool' }));
      expect(chosen()).toEqual(['wool']);

      const form = container.querySelector('form') as HTMLFormElement;

      /* 1 and 2: the event, then the microtask checkpoint. */
      form.dispatchEvent(new Event('reset', { bubbles: true, cancelable: true }));
      await act(async () => { await Promise.resolve(); });

      /*
       * 3: what the browser's restore algorithm does to each control. Not
       * wrapped in `act`, which would flush React's pending work and let it
       * put the DOM back inside this very step — the thing being measured.
       */
      container.querySelectorAll('input').forEach((input) => {
        // eslint-disable-next-line no-param-reassign
        input.checked = input.defaultChecked;
      });
      expect(chosen()).toEqual(['cotton']);

      await settle();

      /* The value never moved, so the DOM has to come back to it. */
      expect(chosen()).toEqual(['wool']);
    });

    /**
     * The window the deferral opens. A task outlives the component easily —
     * a reset that navigates away is the ordinary case — and this callback
     * reaches the consumer's `onChange`, which has no business firing for a
     * group that is gone.
     */
    it('should say nothing when the group unmounts before the reset lands', async () => {
      const onChange = jest.fn();
      const form = withReset(
        <DChoiceGroup
          ariaLabel="Main material"
          options={MATERIALS}
          defaultValue="wool"
          onChange={onChange}
        />,
      );
      fireEvent.click(screen.getByRole('radio', { name: 'Cotton' }));
      onChange.mockClear();

      form.reset();
      cleanup();
      await settle();

      expect(onChange).not.toHaveBeenCalled();
    });

    it('should put an uncontrolled group back to its defaultValue', async () => {
      const form = withReset(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} defaultValue="wool" />);
      fireEvent.click(screen.getByRole('radio', { name: 'Cotton' }));
      expect(chosen()).toEqual(['cotton']);

      form.reset();
      await settle();

      expect(chosen()).toEqual(['wool']);
    });

    /**
     * The one that bites. The browser gets the DOM right on its own; it is
     * the state left holding the old answer that puts it back on the next
     * render, for any reason at all.
     */
    it('should still hold the reset value after an unrelated re-render', async () => {
      function Host() {
        const [, force] = useState(0);
        return (
          <form>
            <DChoiceGroup ariaLabel="Main material" options={MATERIALS} defaultValue="wool" />
            <button type="button" onClick={() => force((tick) => tick + 1)}>bump</button>
          </form>
        );
      }
      const { container } = render(<Host />);
      fireEvent.click(screen.getByRole('radio', { name: 'Cotton' }));
      (container.querySelector('form') as HTMLFormElement).reset();
      await settle();

      fireEvent.click(screen.getByText('bump'));

      expect(chosen()).toEqual(['wool']);
    });

    it('should tell the consumer the value changed', async () => {
      const onChange = jest.fn();
      const form = withReset(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} defaultValue="wool" onChange={onChange} />);
      fireEvent.click(screen.getByRole('radio', { name: 'Cotton' }));
      onChange.mockClear();

      form.reset();
      await settle();

      expect(onChange).toHaveBeenCalledWith('wool');
    });

    it('should say nothing when the reset changes nothing', async () => {
      const onChange = jest.fn();
      const form = withReset(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} defaultValue="wool" onChange={onChange} />);

      form.reset();
      await settle();

      expect(onChange).not.toHaveBeenCalled();
    });

    it('should empty an uncontrolled multi-select back to its defaultValue', async () => {
      const form = withReset(<DChoiceGroup ariaLabel="Main material" multiple options={MATERIALS} defaultValue={['wool']} />);
      fireEvent.click(screen.getByRole('checkbox', { name: 'Cotton' }));
      expect(chosen('checkbox')).toEqual(['wool', 'cotton']);

      form.reset();
      await settle();

      expect(chosen('checkbox')).toEqual(['wool']);
    });

    /**
     * The hole this leaves open: a required group emptied by a reset would go
     * on counting a selection nothing shows, and the form would submit with
     * nothing chosen.
     */
    it('should block a required multi-select again after a reset empties it', async () => {
      const form = withReset(<DChoiceGroup ariaLabel="Main material" multiple required options={MATERIALS} />);
      fireEvent.click(screen.getByRole('checkbox', { name: 'Cotton' }));
      expect(form.checkValidity()).toBe(true);

      form.reset();
      await settle();

      expect(chosen('checkbox')).toEqual([]);
      expect(form.checkValidity()).toBe(false);
    });

    /**
     * Controlled is the consumer's value, and a reset is not their decision to
     * change it — but the browser has already moved the DOM, so the group has
     * to write their value back over it.
     */
    it('should keep a controlled value across a reset', async () => {
      function Controlled() {
        const [material, setMaterial] = useState('cotton');
        return (
          <form>
            <DChoiceGroup ariaLabel="Main material" options={MATERIALS} value={material} onChange={setMaterial} />
          </form>
        );
      }
      const { container } = render(<Controlled />);
      expect(chosen()).toEqual(['cotton']);

      (container.querySelector('form') as HTMLFormElement).reset();
      await settle();

      expect(chosen()).toEqual(['cotton']);
    });

    it('should survive a group that is not inside a form', () => {
      expect(() => render(<DChoiceGroup ariaLabel="Main material" options={MATERIALS} defaultValue="wool" />)).not.toThrow();
      expect(chosen()).toEqual(['wool']);
    });
  });

  describe('Layout hooks', () => {
    it('should pass a class to the options container and to each option', () => {
      const { container } = render(
        <DChoiceGroup
          ariaLabel="Main material"
          options={MATERIALS}
          optionsClassName="grid gap-2"
          optionClassName="g-col-4"
        />,
      );

      expect(container.querySelector('.d-choice-group-options')).toHaveClass('grid', 'gap-2');
      container.querySelectorAll('.d-choice').forEach((option) => {
        expect(option).toHaveClass('g-col-4');
      });
    });
  });

  /**
   * A group with no name is a `<fieldset>` with no `<legend>`: announced as a
   * group, with nothing saying what it is a group of.
   *
   * `label` or `ariaLabel` is required by the type, so TypeScript stops this
   * before it runs. The cast below is the point of the test — it stands in for
   * the callers the type cannot reach, which is who the warning is for.
   */
  describe('Accessible name', () => {
    const unnamed = (name: string) => (
      { options: MATERIALS, name } as unknown as DChoiceGroupProps
    );

    it('should warn when the group has no name at all', () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

      render(<DChoiceGroup {...unnamed('unnamed-once')} />);

      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('has no accessible name'));
      warn.mockRestore();
    });

    /* Once per group, not once per render: a re-render is not a second group. */
    it('should warn once however often the same group renders', () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const { rerender } = render(<DChoiceGroup {...unnamed('unnamed-twice')} />);
      rerender(<DChoiceGroup {...unnamed('unnamed-twice')} />);

      expect(warn).toHaveBeenCalledTimes(1);
      warn.mockRestore();
    });

    const named: [string, DChoiceGroupProps][] = [
      ['label', { options: MATERIALS, label: 'Main material' }],
      ['ariaLabel', { options: MATERIALS, ariaLabel: 'Main material' }],
    ];

    it.each(named)('should not warn when named with %s', (_, props) => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

      render(<DChoiceGroup {...props} />);

      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });
});
