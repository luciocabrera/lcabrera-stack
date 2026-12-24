import type { GroupFieldNode } from '#ui/components/Form/Form.types';

export type FormFieldGroupProps<TValues extends Record<string, unknown>> = {
  readonly field: GroupFieldNode<TValues>;
};

export type UseGroupDescriptionArgs = Pick<
  GroupFieldNode<Record<string, unknown>>,
  'description' | 'label'
>;
