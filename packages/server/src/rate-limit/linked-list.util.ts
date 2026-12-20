/**
 * Adding at one end, reading the other and removing any node each take the same time
 * at every size, which no array offers. Removing a node that already left does nothing.
 */

export type LinkedListNode<TValue> = {
  newer: LinkedListNode<TValue> | undefined;
  older: LinkedListNode<TValue> | undefined;
  readonly value: TValue;
};

export class LinkedList<TValue> {
  public newest: LinkedListNode<TValue> | undefined = undefined;
  public oldest: LinkedListNode<TValue> | undefined = undefined;
  public size = 0;

  public append(value: TValue) {
    const node: LinkedListNode<TValue> = {
      newer: undefined,
      older: this.newest,
      value,
    };
    if (this.newest === undefined) {
      this.oldest = node;
    } else {
      this.newest.newer = node;
    }
    this.newest = node;
    this.size += 1;
    return node;
  }

  public remove(node: LinkedListNode<TValue>) {
    const { newer, older } = node;
    if (older === undefined && this.oldest !== node) {
      return;
    }
    if (older === undefined) {
      this.oldest = newer;
    } else {
      older.newer = newer;
    }
    if (newer === undefined) {
      this.newest = older;
    } else {
      newer.older = older;
    }
    node.newer = undefined;
    node.older = undefined;
    this.size -= 1;
  }
}
