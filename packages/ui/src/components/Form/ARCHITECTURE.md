# Form Architecture

Declarative, `fields`-driven form component — the `Table`/`columns` philosophy
applied to forms (`fields` instead of `columns`). Renders from a recursive
`group`/`row`/`tab`/leaf field tree, submits through React Router's native
`<Form>` (or `useFetcher().Form` as an opt-in), and supports `create`/`edit`/
`view` modes with dirty-check-gated edit submission and a built-in
footer: Accept, and Cancel when `cancelTo` is set (see ADR-005; Cancel's discard-changes confirmation is
documented under **Cancel & Discard-Changes Flow** below).

## File Structure

Every component gets its own directory with its own `.types.ts` (bundle
pattern) — including internal, non-barrel-exported delegates like `FormBody`,
`FormFields`, `FormField`, and each leaf field, matching `Table`'s own
`TableContent` precedent for private view delegates.

```
Form/
├── ARCHITECTURE.md
├── Form.component.tsx        → Root: thin shell — FormProvider (owns all init) > FormHandle > FormBody
├── Form.test.tsx             → Integration tests via react-router's createRoutesStub
├── Form.requests.test.tsx    → What the README says about failed requests, JavaScript off, hidden inputs and results
├── Form.leaving.test.tsx     → What asks before unsaved changes are lost, and what does not
├── Form.withoutCancel.test.tsx → The footer with and without `cancelTo`
├── Form.types.ts             → FieldNode union, FormProps, FormMode
├── index.ts                  → Barrel: Form + public types
│
├── FormBody/
│   ├── FormBody.component.tsx → The view shell: React Router Form/fetcher.Form (formId-keyed) + submit gating; self-connects formId/submission
│   ├── FormBodyFooter/        → Footer shell for discard-changes confirmation + private action-row delegate
│   ├── FormBody.stylex.ts
│   ├── FormBody.types.ts      → Pick<FormProps, 'action' | 'children' | 'method'>
│   ├── useTakeSavedValues.hook.ts → Seeds the store again after a save that redirects back to the page
│   ├── useSyncIsFormSubmitting.hook.ts → Mirrors the router's submitting state into metaStore
│   └── index.ts
│
├── FormDiscardDialog/         → The "Discard changes?" question, drawn for Cancel and for a navigation
│
├── Form.leavingTabs.test.tsx → The same question for a form in a closed tab, and for two forms at once
├── FormLeaveGuard/            → Reports the form to the host that asks before its changes are lost
│   ├── FormLeaveHost/         → Holds the forms below it and asks for them; the outermost one wins, and Tabs is one
│   ├── FormLeaveReport/       → Hands the form's stores and element to the host
│   ├── FormLeaveAsker/        → Mounts FormLeaveQuestion while a form of the host has unsaved changes
│   └── FormLeaveQuestion/     → The router blocker and the beforeunload listener, so neither exists for an unchanged form (ADR-205)
│
├── FormHandle/
│   ├── FormHandle.component.tsx → Renders its children (FormBody); binds `ref` to the setValues/reset actions with useImperativeHandle (ADR-176)
│   └── FormHandle.types.ts
│
├── hooks/
│   └── useIsFormSubmitting.hook.ts → The router's submitting state for this formId, in both submission modes (+ .test)
│
├── contexts/
│   ├── index.ts               → Barrel: FormProvider + all selectors/actions
│   └── FormContext/
│       ├── FormContext.context.ts    → createContext (undefined default)
│       ├── FormContext.provider.tsx  → Provider: owns init (useId, flattenFields, both store snapshots via utils), syncs later serverErrors/mode/fields identities through `syncStoreFromProps`
│       ├── FormContext.types.ts      → FormFieldsState, FormMetaState, FormContextValue, FormProviderProps
│       ├── useFormContextValue.hook.ts → use(FormContext) with guard (infra only)
│       ├── useFieldsStore.hook.ts     → Shared useSyncExternalStore wrapper over fieldsStore (mirrors Table's useColumnsStore/useFiltersStore)
│       ├── useMetaStore.hook.ts       → Shared useSyncExternalStore wrapper over metaStore (mirrors Table's useMetaStore)
│       ├── actions/
│       │   ├── useFocusInvalidField.hook.ts → Focuses one field and scrolls to it, once per submit
│       │   ├── useReadFormValues.hook.ts → A reader of fieldsStore's values, called when a footer action is clicked, so the footer does not re-render per edit
│       │   ├── useResetFormValues.hook.ts → The handle's reset: values and baseline together, or back to the baseline; drops every error
│       │   ├── useSetSavedFormValues.hook.ts → The values a save left, as values and baseline; keeps what was edited since it was sent
│       │   ├── useSetIsFormSubmitting.hook.ts → Writes metaStore's isSubmitting
│       │   ├── useSetFormValues.hook.ts → The handle's setValues: the given values, keeping the baseline; drops their errors
│       │   ├── useShowFormErrors.hook.ts → The handle's showErrors: validateFields over the present errors, then asks for the focus; pinned in `FormPreview.formErrors.test.tsx`
│       │   ├── useSetFieldValue.hook.ts  → Writes one field's value into fieldsStore, drops that field's error, and calls `onValuesChange` when the value changed (+ .test; the callback is pinned in `Form.onValuesChange.test.tsx`)
│       │   ├── useReadFormConfirmation.hook.ts → Calls `toConfirmation` with the values as they are now
│       │   ├── useSubmitForm.hook.ts     → Pre-submit gate (no args): reads metaStore (hasSubmit + mode + leafFields) + fieldsStore; refuses every submit when hasSubmit is false, else dirty-check + validateFields
│       │   ├── useAllowFormLeave.hook.ts → Lets the one navigation that follows leave a changed form without a question
│       ├── selectors/
│       │   ├── useGetAccessorToFocus.hook.ts → The first invalid field while a submit still owes it the focus
│       │   ├── useGetFieldError.hook.ts   → useFieldsStore((s) => s.errors[accessor])
│       │   ├── useGetFieldValue.hook.ts   → useFieldsStore((s) => s.values[accessor])
│       │   ├── useGetFormCancelLabel.hook.ts → useMetaStore((s) => s.cancelLabel)
│       │   ├── useGetFormCancelTo.hook.ts    → useMetaStore((s) => s.cancelTo)
│       │   ├── useGetFormFields.hook.ts      → useMetaStore((s) => s.fields)
│       │   ├── useGetFormFooterActions.hook.ts → useMetaStore((s) => s.footerActions)
│       │   ├── useGetFormHasSubmit.hook.ts   → useMetaStore((s) => s.hasSubmit)
│       │   ├── useGetFormId.hook.ts          → useMetaStore((s) => s.formId)
│       │   ├── useGetFormLeafFields.hook.ts  → useMetaStore((s) => s.leafFields)
│       │   ├── useGetFormMode.hook.ts        → useMetaStore((s) => s.mode)
│       │   ├── useGetFormSubmission.hook.ts  → useMetaStore((s) => s.submission)
│       │   ├── useGetFormSubmitLabel.hook.ts → useMetaStore((s) => s.submitLabel)
│       │   ├── useGetIsFormDirty.hook.ts     → useFieldsStore((s) => isFormDirty(...))
│       │   └── useGetShouldFormAskBeforeLeaving.hook.ts → useMetaStore((s) => s.shouldAskBeforeLeaving)
│       └── utils/
│           ├── getInitialFieldsState.util.ts   → initialValues/leafFields/serverErrors → first fieldsStore snapshot (+ .test)
│           └── getInitialFormMetaState.util.ts → Form props → first metaStore snapshot, resolves label/submission defaults (+ .test)
│
├── FormFields/
│   ├── FormFields.component.tsx  → Store-connected root (zero props): useGetFormFields → FormFieldsList
│   ├── FormFieldsList/           → Recursive walker: computes stable key, dispatches each node type to its subcomponent
│   │   ├── FormFieldsList.component.tsx
│   │   ├── FormFieldsList.types.ts
│   │   └── FormFieldsList.stylex.ts → `stack` layout + `region`/`scroll` (root list only, see Layout)
│   ├── contexts/
│   │   └── FormFieldsRendererContext/ → Supplies `FormFieldsList` to Group/Row/Tabs (see below — breaks an import cycle)
│   │       ├── FormFieldsRendererContext.context.ts → createContext (undefined default)
│   │       ├── FormFieldsRendererContext.types.ts   → RenderFieldsFn (TValues erased to Record<string, unknown> at the boundary, mirrors AnyFieldComponent)
│   │       └── useFormFieldsRendererContext.hook.ts → use(context) with guard (infra only)
│   ├── FormFieldGroup/           → `group` node: bordered card section with an optional header; `collapsible`/`defaultCollapsed` make the header a toggle button (collapsed body is display:none, not unmounted, so values still submit) (.component + .types + .stylex + .test)
│   ├── FormFieldRow/             → `row` node: horizontal cells of nested fields; equal-width by default, optional positional `spans` widen individual cells (per-cell grow factor via dynamic StyleX); the cells stack when the row is narrower than 26rem (.component + .types + .stylex + .test)
│   ├── FormFieldTabs/            → `tab` node: one Tabs panel per tab, a `badge` after a label, a `notice` before the fields, the open tab its own or the node's `selectedTab`; fills the height and scrolls only as the root's lone node (.component + .types + .test)
│   └── utils/
│       ├── collectAccessors.util.ts     → Node → flattened leaf accessors (recursive, + .test)
│       ├── findTabLabel.util.ts         → Accessor → label of the tab that holds it (+ .test)
│       ├── getFieldKey.util.ts          → Node → stable `type:accessor|accessor` React key (+ .test)
│       └── hasScrollOwningChild.util.ts → Root fields → does a lone tab child already scroll? (+ .test)
├── FormField/
│   ├── FormField.component.tsx   → Registry dispatch by field.type
│   ├── FormField.types.ts
│   └── FormField.constants.ts    → fieldRegistry: type → leaf component
├── FormFieldChrome/
│   ├── FormFieldChrome.component.tsx → Shared label/description/error wrapper
│   └── FormFieldChrome.types.ts
│
├── fields/
│   ├── useFormField.hook.ts → Shared per-leaf-field wiring: useId + value/error/mode selectors + isDisabled + accessor-bound setValue (every leaf field consumes it)
│   ├── formInput.stylex.ts → The Form's own leaf-input styles (tokenized radius + focus-accent ring), deliberately separate from the Table's filters.stylex; consumed by Text/Number/Date/CurrencyField
│   ├── TextField/     → text | email | password | tel | textarea (new bare input)
│   ├── NumericFieldControl/ → shared decimal control (FormFieldChrome + a text input with inputMode=decimal, read in the app locale, optional adornment, right-aligned value); NumberField & CurrencyField render it so the wiring is not duplicated
│   ├── NumberField/   → number (renders NumericFieldControl)
│   ├── CurrencyField/ → currency (NumericFieldControl + trailing currency-symbol adornment, which follows the right-aligned value; view/read formats as currency). utils/getCurrencySymbol.util
│   ├── DateField/     → date | datetime (new bare input)
│   ├── BooleanField/  → wraps Checkbox or ToggleSwitch
│   ├── SelectField/   → wraps VirtualSelect + hidden inputs for FormData
│   ├── RadioField/    → wraps RadioOptionGroup
│   ├── ColorField/    → RadioOptionGroup over a palette with swatches; the radio carries the value, so it posts without scripts. ColorChooser is an unnamed native colour input that only sets the value; ColorPreview draws text on it
│   ├── CustomField/   → escape hatch via field.renderField(...)
│   └── FormFieldDisplay/ → read-only `view`-mode renderer: label + formatted value text (not a disabled widget). utils/{formatFieldDisplayValue,resolveOptionLabels,stringifyLeafValue}.util
│   (each: <Name>.component.tsx + <Name>.types.ts; TextField/RadioField/FormFieldDisplay/CurrencyField/NumericFieldControl also <Name>.stylex.ts; per-consumer helpers live in <Name>/utils/ behind an index.ts barrel)
│   (the former PathField/PathBrowserModal `path` leaf was removed — no filesystem-coupled field types)
│
├── builders/                   → Public field-tree DSL (exported from the barrel):
│   ├── createFieldBuilders.util.ts → Binds TValues once → { field, choiceField, colorField, toggleField, fieldRow, fieldGroup } (a generic builder can't infer TValues from a string accessor)
│   ├── field.util.ts               → Base leaf (text/email/tel/number/currency/date/textarea) + flat clientValidation
│   ├── choiceField.util.ts         → Options leaf (select | radio | color)
│   ├── colorField.util.ts          → Colour leaf: choiceField plus `hasCustomColor` and `previewText`
│   ├── toggleField.util.ts         → Boolean toggle leaf (variant: 'toggle')
│   ├── fieldRow.util.ts / fieldGroup.util.ts → Row / card-group containers
│   ├── buildFieldValidation.util.ts → Flat opts → { clientValidation } (value-shape-agnostic)
│   ├── toFieldOptions.util.ts       → string[] → { label, value }[] (value-shape-agnostic)
│   └── index.ts                     → Barrel (each builder: .util + .test)
│
└── utils/
    ├── findColorOption.util.ts  → The option whose colour a value is, whatever the letter case (+ .test)
    ├── findFieldControl.util.ts → Field id → its focusable control, or the chosen/first radio (+ .test)
    ├── getFirstInvalidAccessor.util.ts → First leaf with an error, in field order (+ .test)
    ├── flattenFields.util.ts    → Recursive walker → readonly LeafFieldDef[]
    ├── getInitialValues.util.ts → leafFields + initialValues → full TValues
    ├── mergeSavedValues.util.ts → The saved values, with the fields changed since the form was sent (+ .test)
    ├── validateFields.util.ts   → Hand-rolled client validation (non-Zod, instant feedback only)
    └── isFormDirty.util.ts      → Subset compare (array-aware) for edit-mode gating
```

## Store Pattern

**Two stores in one `FormContext`, not one combined store** — matching
`Table`'s `TableConfigContextValue` (`columnsStore` + `metaStore` together)
rather than treating "one context" as "one store." Split by rate-of-change
and by whether the state is keyed to a single field, per the `store-pattern`
skill:

```typescript
// Low-frequency, form-level config — not keyed by any field.
// Fields are to a form what columns are to the table: definitions owned by
// the store so consumers subscribe via selectors instead of prop drilling.
FormMetaState<TValues> = {
  cancelLabel: string;      // default resolved at init ('Cancel')
  cancelTo?: string;        // undefined → no Cancel button, no discard dialog
  fields: readonly FieldNode<TValues>[];
  formId: string;           // provider-owned useId — hidden-input marker + fetcher key
  isLeaveAllowed: boolean;  // set by the form's own submit and a confirmed Cancel, cleared by the blocker
  isSubmitting: boolean;    // written by FormBody from the router's state
  leafFields: readonly LeafFieldDef<TValues>[];
  mode: FormMode;
  onValuesChange?: ({ changedAccessor, values }) => void; // synced on identity change
  shouldAskBeforeLeaving: boolean; // left out, whether there is a cancelTo
  submission: FormSubmission; // default resolved at init ('navigation')
  submitLabel: string;      // default resolved at init ('Accept')
};

// High-frequency, every slice keyed by accessor
FormFieldsState<TValues> = {
  errors: FieldErrors<TValues>;
  initialValues: TValues;  // frozen pristine snapshot from mount — edit-mode dirty baseline
  isErrorFocusPending: boolean; // see Focus After a Failed Submit
  values: TValues;
};
```

Each store gets its own thin `useSyncExternalStore` wrapper —
`useFieldsStore(selector)` and `useMetaStore(selector)` — exactly mirroring
`Table`'s `useColumnsStore`/`useMetaStore`/`useFiltersStore`. Every selector
hook (`useGetFieldValue`, `useGetFieldError`, `useGetFormMode`,
`useGetIsFormDirty`) is then a one-line call into the matching store-hook
with its own selector function — including the accessor-keyed ones
(`useGetFieldValue(accessor)` selects `state.values[accessor]`), the same
shape as `Table`'s `useGetNormalizedColumn(columnKey)` and `FiltersData`'s
`useGetFilterData(columnKey)`. Components never touch `fieldsStore.get()`/
`.set()` or `metaStore.get()`/`.set()` directly — only these selector hooks
and the action hooks (`useSetFieldValue`, `useSubmitForm`).

Why split at all, given `useSyncExternalStore`'s snapshot-equality check
already prevents unnecessary re-renders regardless: every write to either
store still wakes every subscriber of _that_ store to re-run its selector,
even when the result doesn't change enough to re-render. Keeping `values`
(written on every keystroke) out of the same store as `mode` (written
essentially never) means a value change doesn't invoke `mode`'s selector at
all — the same reasoning `Table` already applies by keeping `columnsStore`
separate from `dataStore`. `useSubmitForm` is the one action that needs
both stores (mode to decide whether to run the dirty check, values/
initialValues to run it) — reading multiple stores from one action and
snapshotting each once is an explicitly allowed action responsibility, the
same as `Table`'s `useSetColumnFilter` reading both `TableConfig` and
`TableData`.

`FormProvider` is the only place that creates the stores and computes both
initial snapshots (`useId` + `flattenFields` + the two `getInitial*State`
utils, mirroring `ColumnDrawerContext`'s `getInitialColumnsState`); it also
re-syncs `serverErrors`, `mode`, `cancelTo`, the labels, and `fields`
(definitions rebuilt from fresh loader data) when those props change.
`Form.component.tsx` is a pure composition shell. `submission` is init-only
config.

## Value Changes

`onValuesChange` is form-level config, so it sits in `metaStore` and the
provider re-syncs it with the labels and `mode`. A host that passes a new
function on every render therefore writes `metaStore` once per render, and
every meta selector re-runs. None of them re-renders, because each returns a
scalar or a reference that changes only with its own prop; a new meta selector
that returned a freshly built object would re-render on every host render.

`useSetFieldValue` is the only caller. It reads both stores once, writes the
value, and then calls the callback with `{ changedAccessor, values }`, unless
the stored value was already `Object.is` the new one. The write still happens in
that case, because it also drops the field's error. Nothing else that changes
`fieldsStore` reports: the first snapshot, `serverErrors`, a submit's errors and
the focus flag are not edits.

## Tab State

A `tab` node's open tab is `FormFieldTabs`' own state unless the node sets
`selectedTab`; then the node's value wins and the own state only follows along.
`onSelectedTabChange` reports in two places:

- the `Tabs` select handler, for a pick, unless the picked tab is already open;
- an effect keyed on the tab that holds the field to focus, for a failed submit.
  There is no event handler at this level to report from. The effect reads the
  latest callback through `useEffectEvent`, and compares against the tab shown
  in the previous commit, kept in a ref an effect updates after each commit. A
  submit whose field is already in the open tab therefore reports nothing.

`FormFieldTabs` provides `TabsCompletePanelsContext`, so a closed tab's fields
render with the open tab's and go into an `<Activity>` hidden only once they have
mounted. A submission reads the document, so they have to be there from the
server's HTML on
([ADR-201](../../../../../docs/decisions/ADR-201-render-a-form-s-closed-tabs-from-the-start.md)).

A tab's `notice` is the first child of the panel's own column, with the gap the
fields have between them. It has no wrapper, so a notice that renders nothing
leaves no gap, and a tab without fields draws no empty list after it.

A tab's `badge` follows its label inside the tab button, after a space, so the
button's accessible name is the label and the badge's text.

## Values From Outside

A host puts values into a mounted form through `ref`, not through a prop
(ADR-176). `Form` renders the private `FormHandle` inside `FormProvider`, around
`FormBody`, and it binds the handle to three actions:

- `useSetFormValues`: merges the given values over the current ones, drops those
  fields' errors and keeps `initialValues`, so the dirty check compares against
  what the form mounted with.
- `useResetFormValues`: sets `values` and `initialValues` together, filling the
  fields left out through `getInitialValues` and the leaf fields in `metaStore`,
  or copies `initialValues` back when called with nothing. It drops every error.

Both clear `isErrorFocusPending`, as an edit does, and neither calls
`onValuesChange`.

- `useShowFormErrors`: validates every leaf field, keeps an error the server gave for a
  field that passes, and sets `isErrorFocusPending`, so the first invalid field opens its
  tab or group and takes the focus. It has no dirty check and submits nothing.
  `FormPreview` calls it through `formRef` once its dialog has closed with errors.

### State Ownership Rule

No store state is prop-drilled through the shells. Each delegate reads the
selectors and dispatches the actions it needs itself:

| Delegate                | Reads (selectors)                                                                 | Dispatches (actions) |
| ----------------------- | --------------------------------------------------------------------------------- | -------------------- |
| `Form`                  | — (pure composition)                                                              | —                    |
| `FormBody`              | formId, submission                                                                | submitForm           |
| `FormFields`            | fields                                                                            | —                    |
| `FormBodyFooter`        | mode, cancelTo                                                                    | —                    |
| `FormBodyFooterActions` | mode, formId, submission, cancelLabel, cancelTo, submitLabel, leafFields, isDirty | —                    |
| leaf fields             | fieldValue, fieldError, mode (via `useFormField`)                                 | setFieldValue        |

`FormBodyFooterActions` derives `isSubmitting` itself, through
`useIsFormSubmitting`: the fetcher is keyed by `formId` (`useFetcher({ key: formId })` in both `FormBody` and the action row
observes the same fetcher instance), and the navigation flavour matches the
hidden `formId` input against `navigation.formData`.

## Layout

`FormBody` owns the form's vertical layout, because the footer is a child of
the `<form>` element (it has to be — the submit button participates in native
form submission) and therefore cannot be hoisted into a host's own footer slot.

```mermaid
graph TD
  form["&lt;form&gt; — flex column, flex: 1 1 auto, minHeight: 0"]
  form --> fields["FormFields → FormFieldsList root stack<br/>styles.region (flex: 1 1 auto, minHeight: 0)<br/>+ styles.scroll (paddingBlockEnd) unless a lone tab child already scrolls"]
  form --> footer["FormFooter → FormFooterActions<br/>sticky wrapper (insetBlockEnd: 0, flexShrink: 0)<br/>→ action row: block padding + border-top, no background"]
```

The scroll boundary is the **fields region**, never the form itself, so the
action row stays pinned to the bottom edge no matter how tall the field tree
gets. This only binds when a host constrains the form's height — `Modal`'s body
is a flex column that hands its full height to a `flex: 1 1 auto` child (see
`Modal/ARCHITECTURE.md`), which is what makes the pinning take effect there. On
an unconstrained page the form hugs its content and the page's own scroll
container scrolls it, and the footer sticks to that container's bottom edge
instead (below), so the same markup serves both.

There is **no wrapper element and no prop**: `FormFieldsList`'s existing root
stack _is_ the scroll container, and it owns that style itself
(`FormFieldsList.stylex` → `region`). Since the walker is recursive, it has to
apply `region` at the root and nowhere else — it reads
`FormFieldsRendererContext` for that. Every list renders inside its parent's
provider, so the one that reads `undefined` is by construction the outermost.
A nested list picking up `region` would become a scroll container of its own,
clipping `VirtualSelect` dropdowns inside every group/row/tab for no benefit.

Two more consequences worth knowing before changing it:

- **The host must not be the scroller too.** Two nested `overflow: auto`
  containers put the footer back inside the outer one, which is exactly the bug
  this replaced.
- **`overflow-y: auto` computes `overflow-x` to `auto`**, so the fields region
  clips on every edge, and a focus ring is ink overflow that no scroll range
  reaches. `styles.scroll` therefore carries `spacing.xxs` of block-start and
  inline padding and `spacing.md` of block-end padding — the
  widest ring a field control draws (`2px` + `2px` offset) would otherwise be
  cut off at the edges. The inline padding is cancelled by an equal negative
  inline margin, so the fields start on the host's content edge and the ring
  room is borrowed from the host's own inline padding. A host therefore needs
  at least `spacing.xxs` of inline padding around a form; with none, the list
  overflows it by that much. `FormFields.focusRing.test.ts` compiles the control
  styles and fails if either inset drops below that ring. A form whose only
  root node is a tab scrolls one level down: `TabsContent` puts `overflow: auto`
  on the wrapper around its panels (`styles.tabContent`, applied because
  `FormFieldTabs` passes `shouldFillHeight` for that tab), and each panel sits
  flush inside that wrapper with no block padding. `FormFieldTabs` therefore wraps
  each panel's fields in `spacing.xxs` of block padding. The panel has no
  inline padding either (below), so under `TabsSharedEdgesContext` the wrapper
  borrows the ring's inline room the way the root list does: `TabsContent`'s
  `styles.sharedEdges` is `spacing.xxs` of inline padding cancelled by an equal
  negative inline margin, and the host's inline padding has to hold it. `VirtualSelect`'s dropdown
  is absolutely positioned rather than portalled, so it is clipped by this
  region near the bottom of a tall form.
- **The footer carries its own rule and starts on the fields' edge**:
  `spacing.sm` of block padding and a `borderPrimary` rule on top, which is
  what separates a pinned action row from the content scrolling behind it. It
  has no inline padding, so the first button lines up with the first field,
  which holds because no root node insets its fields:
  - fields in the root list bring no inset, and start on the host's content
    edge with the first button;
  - a tab node in the root list, alone or beside other root nodes, brings a
    `Tabs` strip that starts on the host's content edge, and a `Tabs` panel
    would inset its fields by `spacing.sm` (`TabsContent.stylex` →
    `tabPanel`). `FormFieldTabs` passes `hasPadding: false` for a tab that is
    a root node, matched by identity against the root fields, so its panels
    drop that inset. The strip, the fields and the footer's first button then
    share the host's content edge, and the footer has no inline padding in
    any form. The room for a focus ring comes from whichever container clips:
    the root list's `styles.scroll` beside other nodes, and `TabsContent`'s
    `styles.sharedEdges` for a lone tab node (above). On the end side, the
    fields end with the strip and the last button until their container has
    overflowed (below). A tab nested in a group, a row or another tab keeps
    the inset: its fields start on the group's inset, so they cannot line up
    with the footer either way
    ([ADR-181](../../../../../docs/decisions/ADR-181-a-form-s-root-tab-panels-share-the-strip-s-edges-through-a-private-tabs-context.md)).

  The form therefore sets **no `gap`** — the rule belongs directly under the
  content it cuts off, not floating in dead space above it. The space between
  the last field and the rule is block-end padding inside whichever container
  scrolls, so it shows under the last field once the fields are scrolled to
  their end and the rule still sits where they are cut off before that: the
  root list's `styles.scroll`, or, for a lone tab node, `FormFieldTabs`
  `styles.scrollEnd` on each panel's fields inside `TabsContent`. A host that
  wants the footer flush against its own edge drops its block-end padding.

- **The footer sticks to the nearest scroll container, and the fields are
  clipped where it begins**, where the browser supports scroll-driven
  animations and `scroll-state` queries
  ([ADR-171](../../../../../docs/decisions/ADR-171-stick-a-form-s-footer-and-clip-the-fields-under-it.md)).
  `FormFooterActions` wraps the action row in `styles.sticky`: a `position`
  read from `formFooterVars.position` under
  `@supports (animation-timeline: view()) and (container-type: scroll-state)`,
  plus `insetBlockEnd: 0`. The form is its containing block, so the row stays
  at the scroll container's bottom edge while the form's top is in view and
  returns to its place after the last field at the end. In a capped host it
  already sits at that edge, so sticking moves it nowhere. A browser outside
  the condition keeps the row in the flow, as before. The row paints no
  background, so the fields must not paint under it:
  - both the position and the list's animation are variables that default to
    `static` and `none`. `FormBody` sets them to `sticky` and the clip
    keyframes (`styles.pinnedFooter`) only while a zero-height element after
    the footer is hidden below the nearest scroll container's bottom edge,
    less 64 pixels (`useIsFormEndBelowFold`, an `IntersectionObserver`), and never when
    the form is given `isFooterPinned={false}`. A
    sticky or clipped element is a stacking context, and a form that does not
    need to stick must composite with its host exactly as before;
  - under the same condition, the root list's `region` style runs a
    scroll-driven animation of its `clip-path` on a `view()` timeline whose
    insets leave a zero-height range one pixel below the line where a stuck
    footer begins. The clip's bottom edge follows that line, and once the
    list ends above it the animation has no effect, so a capped host is never
    clipped;
  - the timeline needs the footer's block size. `FormBody` measures it with
    `useFooterBlockSize`, a stable callback ref: each footer element it is
    attached to is measured during the commit, so the first paint has the
    size, and then followed by a `ResizeObserver` its cleanup disconnects,
    returning the size to 0. A footer that mounts after the form, or comes
    back after it was removed, is measured and observed the same way.
    `FormBody` sets the size as `formFooterVars.blockSize` on the `<form>`,
    which the list reads;
  - while the form is pinned, `FormBody`'s `onFocus` waits a frame, then
    scrolls a control that precedes the footer to the middle of its scroll
    container if the footer covers its visible bottom edge, which keyboard
    focus otherwise leaves behind the row. The visible edge stops at any
    clipping ancestor inside the form (`getVisibleBottom`), so in a capped
    host, where the fields region scrolls and ends at the footer, nothing is
    covered. A
    target inside a `[popover]` or `dialog` within the form is skipped,
    because that layer floats over the form and places itself. It reads the
    footer element that `useFooterBlockSize`'s callback ref records, which
    `FormFooter` passes to the sticky wrapper, so it is the element the size
    is measured from, and it skips a footer no longer in the document.
- **The fields region reserves a gutter only once it has overflowed.** Until
  then it reserves none, so in a page, or in a host below its height cap, the
  fields end where the footer's rule and last button end. `useHasOverflowed`
  watches the region with a `ResizeObserver` and reports `true` the first time
  its content is taller than its box; the list then adds `styles.gutter`
  (`scrollbarGutter: stable`, the inline end edge only) and keeps it for as
  long as it is mounted. So a bar that goes away and comes back as fields or
  messages change never resizes the fields. A list that already overflows when
  it mounts has its bar from the first layout, so its fields never change
  width. One resize is left: a list that first fits and
  then grows past the cap narrows by a bar's width once, when the bar first
  appears. CSS cannot tell a host that will scroll from one that will not, so
  no reservation can avoid both that resize and the gap in a page. The server
  renders no gutter, which is the layout of a list that fits. A form whose
  only root node is a tab scrolls at `TabsContent`, and the same rule holds
  there: `FormFieldTabs` wraps that tab's `Tabs` in `TabsSharedEdgesContext`,
  so `TabsContent` adds its own `styles.gutter` from `useHasOverflowed` too,
  and a tab whose fields fit ends where the strip and the last button end. The
  context reaches that one scroll area and no further: `TabsContent` resets it
  for the panels' children, so a `Tabs` rendered inside a field keeps the
  gutter a standalone `Tabs` reserves from its first layout, which is what
  keeps a fixed-height `Tabs` from shifting sideways when a panel starts to
  overflow. `Modal`'s body keeps `stable both-edges`, which centres plain
  content, and a host drops it under a Form (below), so no field sits behind a
  both-edges gutter.
- **Exactly one container in the chain should scroll**, because a reservation
  costs its inline space whether or not the bar ever appears — and they stack.
  A form whose only root node is a tab scrolls at `TabsContent`; every other
  form, including one whose root mixes a tab with other nodes, at the fields
  region. Two mechanisms keep it to one:
  - `hasScrollOwningChild.util`, read on both sides of the boundary — the root
    list drops `styles.scroll` (keeping `styles.region`, the height a tab
    panel's `height: 100%` needs) when its only child is a `tab` node, and
    `FormFieldTabs` passes `shouldFillHeight` to `Tabs` only when it is that
    node, matched by identity against the root fields. Any other tab, a root
    sibling or one nested at any depth, is as tall as its open panel and
    scrolls with the list around it.
  - `bodyStylex` on `Modal` — a host rendering a Form in a modal zeroes the
    body's gutter, since a Form takes the body's full height and can never
    scroll it (see `Modal/ARCHITECTURE.md` → Layout Sections, which states the
    same contract). It keeps the body's inline padding for every form, a form
    whose only node is a tab group included: that padding is the edge the tab
    strip, the fields and the footer start on, and the room the focus ring
    borrows.

## Submission Flow

```mermaid
graph TD
  A["User clicks Save"] --> B["React Router Form's internal submitHandler calls our onSubmit first"]
  B --> C["handleSubmit calls submitForm() — leafFields read from the meta store snapshot"]
  C --> D{"mode === 'edit' and not dirty?"}
  D -->|"yes"| E["return false → event.preventDefault() → no request sent, DB untouched"]
  D -->|"no"| F["validateFields → fieldsStore.set({ errors })"]
  F --> G{"any errors?"}
  G -->|"yes"| E
  G -->|"no"| H["return true → React Router proceeds: real fetch to the action"]
```

`noValidate` is set on the `<form>` element deliberately: leaf inputs still
carry native `required`/`min`/`max` attributes for accessibility, but native
HTML5 constraint validation would otherwise intercept the click before the
`submit` event — and therefore before `handleSubmit`/`preventDefault` — ever
runs, silently defeating this whole flow.

Client validation (`validateFields.util.ts`) is progressive enhancement only
— instant feedback, not authority. The consuming route's action + Zod schema
is the real gate; `serverErrors` (from `useActionData()`) flows back in via
`FormProvider`'s `serverErrors` prop and is re-synced into the store whenever
it changes identity. The sync writes the errors and nothing else: it leaves
`isErrorFocusPending` alone, so errors passed without a submit show at their
fields and the focus stays put. An empty object clears them; `undefined` leaves
them as they are.

## Focus After a Failed Submit

Every submit that passes the dirty check sets `isErrorFocusPending`, valid or
not. `useGetAccessorToFocus` then answers with the first leaf that has an error,
so client errors answer at once and `serverErrors` answer when they arrive. Three
places react to that accessor:

- `FormFieldGroup` and `FormFieldTabs` open during render when they hold it. Both
  keep their own state, so the reader can close them again afterwards. A `tab`
  node with `selectedTab` cannot open itself: `FormFieldTabs` asks the host
  through `onSelectedTabChange`, and the field waits until the host opens it.
- `useFormField` focuses its control in an effect. React runs no effects inside an
  inactive tab, so a field there waits until its tab is on screen.

`useFocusInvalidField` clears the flag before it focuses, so one submit moves the
focus once. `useSetFieldValue` clears it too: an answer that arrives while the
reader types does not take the focus away.

The selector answers nothing while `isSubmitting`. A host that builds
`serverErrors` on every render hands over the previous answer again during the
request, and the focus has to wait for the new one.

The scroll is instant and centres the control. Centring keeps the error under it
in view, and clears a bar the host sticks to an edge of the page.

## Mode Semantics

- **`create`**: normal submit, gated by client validation only.
- **`edit`**: submit button disabled and submission blocked client-side
  unless at least one field's value differs from the frozen `initialValues`
  baseline (`isFormDirty`, array-aware — a regenerated-but-unchanged array
  from `VirtualSelect` does not count as dirty). Avoids writing to the DB
  when nothing actually changed. The server cannot tell what a reader changed,
  so its markup leaves the button enabled and the check starts at hydration
  (`useIsHydrated`): the browser can post the form before that, or without
  JavaScript.
- **`view`**: each leaf renders read-only as **label + formatted value text**
  (`FormFieldDisplay`), not a disabled input — currency, numbers and
  dates are written in the app's locale (`useLocale`), booleans as Yes/No, and
  select/radio as their option label(s); empty values show an em dash. Custom
  fields keep their own `renderField` escape hatch (forced `isDisabled`). The
  footer (submit/cancel buttons) is not rendered at all. `FormField` routes to
  `FormFieldDisplay` when `mode === 'view'`.

## Cancel & Discard-Changes Flow

The footer renders in `create`/`edit`, never `view`. Its Cancel button and the
discard dialog exist only when `cancelTo` is set. What Cancel does is built into
`FormFooter`, not left to each consumer to wire up:

```mermaid
graph TD
  A["User clicks Cancel"] --> B{"isDirty and shouldAskBeforeLeaving?"}
  B -->|"no"| C["goBack(cancelTo) immediately"]
  B -->|"yes"| D["Open ConfirmDialog: 'Discard changes?'"]
  D -->|"Keep Editing"| E["Close dialog, stay on the form"]
  D -->|"Discard Changes"| C
  C --> F{"history.state.idx > 0?"}
  F -->|"yes"| G["navigate(-1) — back to wherever the user actually came from"]
  F -->|"no"| H["navigate(cancelTo) — e.g. a bookmarked/pasted URL with no in-app history"]
```

- **`cancelTo`** is the fallback route — conventionally the
  entity's list route, but a consumer scoped to one parent entity can point
  narrower, at that parent's detail page rather than the top-level list.
- **`useBackNavigate`** (`packages/ui/src/hooks/`) owns the "was there a
  real in-app previous page" decision via `history.state.idx` — react-
  router's own browser-history position marker — so Cancel doesn't
  strand the user on an external referrer or a blank tab. Generic, reused
  anywhere a "Back" affordance needs the same judgment call, not
  Form-specific.
- **`ConfirmDialog`** (`packages/ui/src/components/ConfirmDialog/`) is a
  plain, Form-agnostic yes/no prompt built on `Modal` — the "would lose
  changes" gate reuses the exact same `isDirty` the submit button already
  computes, so "don't bother the API with no changes" (submit-disabled)
  and "don't silently lose changes on cancel" (confirm-gated) are two
  faces of the same dirty check.

## Leaving With Unsaved Changes

`FormLeaveGuard` covers every other way out ([ADR-205](../../../../../docs/decisions/ADR-205-a-form-asks-before-a-navigation-loses-its-changes.md)).
The router tells a blocker where a navigation goes and not what started it, so
the form's own submit and a confirmed Cancel first set `isLeaveAllowed`. The
blocker reads and clears it. Three details keep that flag from outliving its
navigation:

- it is set only while the form is dirty, since a clean form has no blocker to
  clear it;
- a fetcher submit does not set it, since it never reaches a blocker;
- the blocker reads it before it compares pathnames, so a submit to the same page
  clears it too.

React's `Activity` removes the effects of a closed `Tabs` panel, and a blocker is
an effect. So the question does not live in the form but in a `FormLeaveHost`:
the outermost `Tabs` around the form, or the form itself without one. A form
hands its host a `FormLeaveSource`, which reads the form's own stores. A closed
tab removes the form's effects the same way unmounting does, so the source stays
listed while the form's element is still in the document. One host asks one
question for all its forms. A submit gives permission for its own form, so
sending one form still asks about edits in another. A confirmed Cancel gives it
for every form of the host (`useAllowEveryFormLeave`), because its question
reads the same as the one for a link.

## Footer Actions

`footerActions` and `hasSubmit` reach the footer through `metaStore`, like
`submitLabel` and `cancelTo`, and the provider re-syncs both on identity.
`FormFooterActions` draws Submit when `hasSubmit` is set, Cancel when `cancelTo`
is, and then each footer action as a `type="button"` button, `outline` unless
it names a variant. A click reads the values through `useReadFormValues` at
that moment instead of subscribing to them, so typing does not re-render the
footer. With no button and no `children` the footer renders nothing.

A form with no submit button is still sent by Enter when it has a single text
input (implicit submission). So `useSubmitForm` refuses every submit while
`hasSubmit` is false, and `FormBody` prevents the event.

## Asking Before a Submit

`toConfirmation` sits in `metaStore` and runs in `useConfirmSubmit`, which owns
the form's submit handler. A submit goes through `useSubmitForm` first, so an
invalid or unchanged form never asks. When the question's kind asks under the
`ConfirmationContext` setting, the event is prevented and the form and its
submitter are kept until the answer. Confirming calls
`form.requestSubmit(submitter)`, which runs the same handler again with the
question answered, so the request carries the pressed button's name and value.

The dialog stays mounted once a question was asked. A native `dialog` returns the
focus to the button only when it is closed, not when it is removed.

## Registry Dispatch, Not a Switch

`FormField.constants.ts`'s `fieldRegistry` maps `field.type` → component.
Adding a new leaf type is a new registry entry, not a growing conditional.
Each leaf component is generic over its own `TValues`; erased to a loose
`AnyFieldComponent` shape at the registry boundary and narrowed back inside
each leaf via its own concrete field-def type — the one intentional `any`
in this component, confined to that single boundary.

## Breaking the FormFieldsList ↔ Group/Row/Tabs Cycle

`FormFields` is the store-connected root (zero props — reads the definitions
via `useGetFormFields`); the recursive walking lives in the private
`FormFieldsList` delegate. `FormFieldsList` dispatches to
`FormFieldGroup`/`FormFieldRow`/`FormFieldTabs`, and each of those recurses
back into `FormFieldsList` to render its own nested `fields` array
(`group.fields`, each `row` cell, each `tab`'s `fields`) — genuine mutual
recursion inherent to the group/row/tab/leaf tree shape, not a mistake. A
direct import in both directions is a real circular dependency, though, so
the recursive capability is threaded through
`FormFields/contexts/FormFieldsRendererContext/` instead: `FormFieldsList`
provides itself (`(nested) => <FormFieldsList fields={nested} />`) as the
context value, and `FormFieldGroup`/`FormFieldRow`/`FormFieldTabs` consume
it via `useFormFieldsRendererContext()` rather than importing
`FormFieldsList.component.tsx`. Same erase-at-the-boundary technique as
`AnyFieldComponent` above (`RenderFieldsFn` erases `TValues` to
`Record<string, unknown>`, narrowed back with a cast at each call site).
Unit tests for the three subcomponents provide the context manually
(`<FormFieldsRendererContext value={(nested) => <FormFieldsList fields={nested} />}>`)
since they render each subcomponent in isolation rather than through the
full tree.

## Names, Descriptions and Errors

`useFormField` makes one `fieldId` per leaf, and `getFieldPartIds` derives the ids
of the label, description and error from it. `FormFieldChrome` puts them on the
elements; every leaf spreads `ariaProps` on its control, which carries
`aria-invalid` and an `aria-describedby` that names the error, or the description
while there is no error. `TextInput`, `Textarea`, `Checkbox` and the number,
currency and date inputs read that `aria-invalid` through `isAriaInvalid` and
draw the error border, so the look follows the attribute inside `Form` and,
for the three controls, out of it. `fieldId` sits on the control itself: the
input, the checkbox, the select's trigger. A radio field is the exception, because its
control is a group: `RadioOptionGroup` is the `radiogroup`, named by the label's
id. A custom field gets `fieldId`, `describedBy` and `error` as `renderField`
arguments and puts them on its own control.

## Native Form Participation

Native `<input>`/`<textarea>`/radio inputs participate in `FormData`
automatically via `name`. Two components need explicit handling:

- **`VirtualSelect`** renders no native form control at all — `SelectField`
  mirrors the current selection into hidden `<input type="hidden">`
  elements so React Router's `Form`/`fetcher.Form` still submits real `FormData`.
  An empty string is also what a single select holds before a choice, so
  `SelectField` counts it as chosen only when `options` has an option with that
  value. Clearing such a select chooses that option.
- **`NumericFieldControl`** reads the typed text in the app locale and stores a
  number, so the text and the value differ (`45,5` and `45.5`). Once hydrated it
  takes `name` off the text input and posts the stored number through a hidden
  input, so the action never reads locale text. Before hydration the text input
  keeps `name`, which is what a post without JavaScript sends. Text that is not a
  number is stored as `NaN`, and `validateField` answers it before any
  `clientValidation`, so the submit stops at the field (ADR-162).
- **Native checkboxes** are omitted from `FormData` entirely when unchecked
  (standard HTML behavior, not a bug here) — the consuming action's Zod
  schema must treat an absent boolean field as `false`.

## Input Entered Before Hydration

A reader can fill in a served form before its scripts load. React keeps what most
native controls hold while it hydrates, but the store starts from
`initialValues`, so the next render of the field would write the old value over
it. `useAdoptEarlyInput` runs in the layout effect of the hydrating commit, ahead
of any such render, and each native field stores what its control holds when that
differs from what was served. It goes through the field's own `setValue`, so the
form becomes dirty and `onValuesChange` is called as for any other change. A
field that mounts later, in the browser, finds what React has just put there and
stores nothing.

A textarea served with text is the exception: React writes that text back into
it as part of hydrating the element, ahead of any layout effect.
`useAdoptEarlyText` therefore reads a textarea while the field first renders
(`readEarlyTextarea`), then puts the text back in the control together with its
cursor (`restoreEarlyTextarea`), so that the next render writes nothing and the
cursor stays. It uses that reading once, so a form hidden and shown again does not
get it back. If React has to start the hydration over after it
reached the textarea, the early text is lost, and nothing older is put
back in its place. A field that mounts
later has a new id, so it finds no control to read.

A select needs JavaScript to open, and a custom field owns its control, so
neither takes part.

## After A Save On The Same Page

`initialValues` seeds the store once, and `useTakeSavedValues` seeds it again after
a save. It has to tell a save from a failure, because a failed one must keep the
typed text, also when the loader brings somebody else's changes with it. The status
of the action does not reach the page, and its result does not help either: a second
failure can return the same one as the first. A redirect does, because React Router
marks the location it leads to (`isNewRedirect`). So the hook notes the location and
the values when the form is sent.

- A redirect to the page means the save worked. The store takes the loader's values
  as `values` and `initialValues`. `mergeSavedValues` keeps the fields that changed
  since the form was sent. The location changes together with the loader's data, so
  there is nothing else to wait for.
- Any other navigation drops the note, so nothing later can take the text away.
- A form sent by a fetcher waits for that fetcher, because the reader can open
  another tab while it is on its way. The noted location follows the page until then:
  only the fetcher's own redirect changes it at the moment the fetcher is done. A
  fetcher that is done on the same location returned a result, which drops the note.

It runs in a layout effect, before the browser paints the new data. Only `edit` mode
does this.

## No filesystem-coupled field types

A `path` field type once existed — server filesystem browsing via a
`browseDirectory` loader — and was removed. No Form field touches the host
filesystem, and none should: it is the one field type that cannot work in a
consumer that renders the form somewhere other than where the files are.
