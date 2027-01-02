// @vitest-environment jsdom

import { render, within } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vite-plus/test';

import * as iconBarrel from '#ui/components/Icons';
import * as publicApi from '#ui/public-api';

import { ArrowDownIcon } from './ArrowDownIcon';
import { ArrowUpIcon } from './ArrowUpIcon';
import { BarChartIcon } from './BarChartIcon';
import { CalendarIcon } from './CalendarIcon';
import { CameraIcon } from './CameraIcon';
import { CheckIcon } from './CheckIcon';
import { ClockIcon } from './ClockIcon';
import { CollapseAllIcon } from './CollapseAllIcon';
import { ColumnsOrderIcon } from './ColumnsOrderIcon';
import { CopyIcon } from './CopyIcon';
import { DisclosureIcon } from './DisclosureIcon';
import { EraserIcon } from './EraserIcon';
import { ErrorIcon } from './ErrorIcon';
import { ExpandAllIcon } from './ExpandAllIcon';
import { EyeIcon } from './EyeIcon';
import { EyeOffIcon } from './EyeOffIcon';
import { FileTextIcon } from './FileTextIcon';
import { FilterIcon } from './FilterIcon';
import { GlobeIcon } from './GlobeIcon';
import { GroupRowsIcon } from './GroupRowsIcon';
import { HomeIcon } from './HomeIcon';
import { capturedIconMarkup } from './Icons.fixtures';
import { InfoIcon } from './InfoIcon';
import { LifeBuoyIcon } from './LifeBuoyIcon';
import { LinkIcon } from './LinkIcon';
import { ListAllIcon } from './ListAllIcon';
import { ListCheckedIcon } from './ListCheckedIcon';
import { ListOrderedIcon } from './ListOrderedIcon';
import { ListUncheckedIcon } from './ListUncheckedIcon';
import { LockIcon } from './LockIcon';
import { LogOutIcon } from './LogOutIcon';
import { MaximizeIcon } from './MaximizeIcon';
import { MenuCloseIcon } from './MenuCloseIcon';
import { MenuIcon } from './MenuIcon';
import { MinimizeIcon } from './MinimizeIcon';
import { MonitorIcon } from './MonitorIcon';
import { MoonIcon } from './MoonIcon';
import { MoreVerticalIcon } from './MoreVerticalIcon';
import { PaidIcon } from './PaidIcon';
import { PanelLeftCloseIcon } from './PanelLeftCloseIcon';
import { PanelLeftOpenIcon } from './PanelLeftOpenIcon';
import { PinIcon } from './PinIcon';
import { PinLeftIcon } from './PinLeftIcon';
import { PinOffIcon } from './PinOffIcon';
import { PinRightIcon } from './PinRightIcon';
import { PlusIcon } from './PlusIcon';
import { PriceTagIcon } from './PriceTagIcon';
import { ReceiptIcon } from './ReceiptIcon';
import { RefreshIcon } from './RefreshIcon';
import { RestoreIcon } from './RestoreIcon';
import { SettingsIcon } from './SettingsIcon';
import { SortAscIcon } from './SortAscIcon';
import { SortClearIcon } from './SortClearIcon';
import { SortDescIcon } from './SortDescIcon';
import { SortNeutralIcon } from './SortNeutralIcon';
import { SuccessIcon } from './SuccessIcon';
import { SunIcon } from './SunIcon';
import { UngroupRowsIcon } from './UngroupRowsIcon';
import { UserIcon } from './UserIcon';
import { UsersIcon } from './UsersIcon';
import { WalkInIcon } from './WalkInIcon';
import { WarningIcon } from './WarningIcon';

const iconComponents = [
  { Component: ArrowDownIcon, defaultSize: 24, name: 'ArrowDownIcon' },
  { Component: ArrowUpIcon, defaultSize: 24, name: 'ArrowUpIcon' },
  { Component: BarChartIcon, defaultSize: 24, name: 'BarChartIcon' },
  { Component: CheckIcon, defaultSize: 10, name: 'CheckIcon' },
  { Component: ColumnsOrderIcon, defaultSize: 16, name: 'ColumnsOrderIcon' },
  { Component: DisclosureIcon, defaultSize: 24, name: 'DisclosureIcon' },
  { Component: EraserIcon, defaultSize: 16, name: 'EraserIcon' },
  { Component: ErrorIcon, defaultSize: 24, name: 'ErrorIcon' },
  { Component: EyeIcon, defaultSize: 24, name: 'EyeIcon' },
  { Component: EyeOffIcon, defaultSize: 24, name: 'EyeOffIcon' },
  { Component: FileTextIcon, defaultSize: 24, name: 'FileTextIcon' },
  { Component: FilterIcon, defaultSize: 16, name: 'FilterIcon' },
  { Component: GroupRowsIcon, defaultSize: 16, name: 'GroupRowsIcon' },
  { Component: HomeIcon, defaultSize: 24, name: 'HomeIcon' },
  { Component: InfoIcon, defaultSize: 24, name: 'InfoIcon' },
  { Component: ListAllIcon, defaultSize: 16, name: 'ListAllIcon' },
  { Component: ListCheckedIcon, defaultSize: 16, name: 'ListCheckedIcon' },
  { Component: ListOrderedIcon, defaultSize: 16, name: 'ListOrderedIcon' },
  { Component: ListUncheckedIcon, defaultSize: 16, name: 'ListUncheckedIcon' },
  { Component: LockIcon, defaultSize: 24, name: 'LockIcon' },
  { Component: LogOutIcon, defaultSize: 24, name: 'LogOutIcon' },
  { Component: MaximizeIcon, defaultSize: 16, name: 'MaximizeIcon' },
  { Component: MenuCloseIcon, defaultSize: 24, name: 'MenuCloseIcon' },
  { Component: MenuIcon, defaultSize: 24, name: 'MenuIcon' },
  { Component: MinimizeIcon, defaultSize: 16, name: 'MinimizeIcon' },
  { Component: MonitorIcon, defaultSize: 24, name: 'MonitorIcon' },
  { Component: MoonIcon, defaultSize: 24, name: 'MoonIcon' },
  { Component: MoreVerticalIcon, defaultSize: 12, name: 'MoreVerticalIcon' },
  {
    Component: PanelLeftCloseIcon,
    defaultSize: 24,
    name: 'PanelLeftCloseIcon',
  },
  { Component: PanelLeftOpenIcon, defaultSize: 24, name: 'PanelLeftOpenIcon' },
  { Component: PinIcon, defaultSize: 24, name: 'PinIcon' },
  { Component: PinLeftIcon, defaultSize: 24, name: 'PinLeftIcon' },
  { Component: PinOffIcon, defaultSize: 24, name: 'PinOffIcon' },
  { Component: PinRightIcon, defaultSize: 24, name: 'PinRightIcon' },
  { Component: RefreshIcon, defaultSize: 16, name: 'RefreshIcon' },
  { Component: RestoreIcon, defaultSize: 24, name: 'RestoreIcon' },
  { Component: SettingsIcon, defaultSize: 24, name: 'SettingsIcon' },
  { Component: SortAscIcon, defaultSize: 12, name: 'SortAscIcon' },
  { Component: SortClearIcon, defaultSize: 12, name: 'SortClearIcon' },
  { Component: SortDescIcon, defaultSize: 12, name: 'SortDescIcon' },
  { Component: SortNeutralIcon, defaultSize: 12, name: 'SortNeutralIcon' },
  { Component: SuccessIcon, defaultSize: 24, name: 'SuccessIcon' },
  { Component: CollapseAllIcon, defaultSize: 16, name: 'CollapseAllIcon' },
  { Component: CopyIcon, defaultSize: 24, name: 'CopyIcon' },
  { Component: ExpandAllIcon, defaultSize: 16, name: 'ExpandAllIcon' },
  { Component: PlusIcon, defaultSize: 24, name: 'PlusIcon' },
  { Component: SunIcon, defaultSize: 24, name: 'SunIcon' },
  { Component: UngroupRowsIcon, defaultSize: 16, name: 'UngroupRowsIcon' },
  { Component: UserIcon, defaultSize: 24, name: 'UserIcon' },
  { Component: WarningIcon, defaultSize: 24, name: 'WarningIcon' },
  { Component: CalendarIcon, defaultSize: 24, name: 'CalendarIcon' },
  { Component: CameraIcon, defaultSize: 24, name: 'CameraIcon' },
  { Component: ClockIcon, defaultSize: 24, name: 'ClockIcon' },
  { Component: GlobeIcon, defaultSize: 24, name: 'GlobeIcon' },
  { Component: LifeBuoyIcon, defaultSize: 24, name: 'LifeBuoyIcon' },
  { Component: LinkIcon, defaultSize: 24, name: 'LinkIcon' },
  { Component: PriceTagIcon, defaultSize: 24, name: 'PriceTagIcon' },
  { Component: ReceiptIcon, defaultSize: 24, name: 'ReceiptIcon' },
  { Component: UsersIcon, defaultSize: 24, name: 'UsersIcon' },
  { Component: PaidIcon, defaultSize: 24, name: 'PaidIcon' },
  { Component: WalkInIcon, defaultSize: 24, name: 'WalkInIcon' },
] as const;

const iconsOnTheSetGrid = [
  { Component: ArrowUpIcon, name: 'ArrowUpIcon' },
  { Component: CalendarIcon, name: 'CalendarIcon' },
  { Component: CameraIcon, name: 'CameraIcon' },
  { Component: ClockIcon, name: 'ClockIcon' },
  { Component: GlobeIcon, name: 'GlobeIcon' },
  { Component: LifeBuoyIcon, name: 'LifeBuoyIcon' },
  { Component: LinkIcon, name: 'LinkIcon' },
  { Component: PriceTagIcon, name: 'PriceTagIcon' },
  { Component: ReceiptIcon, name: 'ReceiptIcon' },
  { Component: UsersIcon, name: 'UsersIcon' },
  { Component: PaidIcon, name: 'PaidIcon' },
  { Component: WalkInIcon, name: 'WalkInIcon' },
] as const;

const iconsWithASubpath = [
  ...iconsOnTheSetGrid,
  { Component: FilterIcon, name: 'FilterIcon' },
  { Component: LogOutIcon, name: 'LogOutIcon' },
  { Component: SortClearIcon, name: 'SortClearIcon' },
] as const;

const privateIconFolders: readonly string[] = ['IconBase'];

const gridAttributes = [
  'fill',
  'stroke',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-width',
  'viewBox',
] as const;

const readGridAttributes = (svg?: Element) =>
  gridAttributes.map((name) => [name, svg?.getAttribute(name)] as const);

const iconDirectory = path.dirname(fileURLToPath(import.meta.url));

const packageManifest: unknown = JSON.parse(
  readFileSync(path.resolve(iconDirectory, '../../../package.json'), 'utf8'),
);

const rootExports = new Map(Object.entries(publicApi));

const barrelExports = new Map(Object.entries(iconBarrel));

const overridingProps = {
  className: 'icon-probe',
  size: 32,
  stroke: 'red',
  strokeWidth: '3',
} as const;

const serialiseAttributes = (element: Element) =>
  Array.from(element.attributes, ({ name, value }) => ({ name, value }))
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map(({ name, value }) => ` ${name}="${value}"`)
    .join('');

const toMarkup = (node: Node): string =>
  node instanceof Element
    ? `<${node.localName}${serialiseAttributes(node)}>${Array.from(node.childNodes, toMarkup).join('')}</${node.localName}>`
    : (node.textContent ?? '');

const iconFolderNames = readdirSync(iconDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const iconDirectoryNames = iconFolderNames.filter((name) =>
  name.endsWith('Icon'),
);

describe('Icons', () => {
  it('sweeps every *Icon component in this directory', () => {
    expect(
      iconComponents
        .map(({ name }) => name)
        .toSorted((a, b) => a.localeCompare(b)),
    ).toStrictEqual(iconDirectoryNames.toSorted((a, b) => a.localeCompare(b)));
  });

  it('exports every icon folder from the Icons barrel except the private IconBase', () => {
    expect(
      Object.keys(iconBarrel).toSorted((a, b) => a.localeCompare(b)),
    ).toStrictEqual(
      iconFolderNames
        .filter((name) => !privateIconFolders.includes(name))
        .toSorted((a, b) => a.localeCompare(b)),
    );
  });

  it.each(privateIconFolders)(
    '%s is a folder kept out of the Icons barrel and the root',
    (name) => {
      expect(iconFolderNames).toContain(name);
      expect(barrelExports.has(name)).toBe(false);
      expect(rootExports.has(name)).toBe(false);
    },
  );

  it.each(iconComponents)('$name renders an svg element', ({ Component }) => {
    const { container } = render(<Component />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.tagName.toLowerCase()).toBe('svg');
  });

  it.each(iconComponents)(
    '$name has the correct default size',
    ({ Component, defaultSize }) => {
      const { container } = render(<Component />);
      const svg = container.querySelector('svg');
      expect(svg?.getAttribute('width')).toBe(String(defaultSize));
      expect(svg?.getAttribute('height')).toBe(String(defaultSize));
    },
  );

  it.each(iconComponents)('$name accepts custom size', ({ Component }) => {
    const { container } = render(<Component size={32} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('32');
    expect(svg?.getAttribute('height')).toBe('32');
  });

  it.each(iconComponents)(
    '$name renders the markup captured for it',
    ({ Component, name }) => {
      const { container } = render(
        <>
          <Component />
          <Component {...overridingProps} />
        </>,
      );
      expect(Array.from(container.childNodes, toMarkup)).toStrictEqual([
        capturedIconMarkup[name].default,
        capturedIconMarkup[name].overridden,
      ]);
    },
  );

  it.each(iconComponents)(
    '$name holds no text node, so a link around it reads only its label',
    ({ Component }) => {
      const { container } = render(
        <a href='/x'>
          <Component />
          Item label
        </a>,
      );
      const link = within(container).getByRole('link', { name: 'Item label' });
      const textNodes = document.evaluate(
        './/text()',
        link,
        null,
        XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
        null,
      );
      expect(
        Array.from(
          { length: textNodes.snapshotLength },
          (_, index) => textNodes.snapshotItem(index)?.textContent,
        ),
      ).toStrictEqual(['Item label']);
      expect(link.textContent).toBe('Item label');
    },
  );

  it.each(iconsOnTheSetGrid)(
    '$name draws on the view box and stroke HomeIcon uses',
    ({ Component }) => {
      const { container } = render(
        <>
          <HomeIcon />
          <Component />
        </>,
      );
      const [reference, drawn] = [
        ...container.querySelectorAll(':scope > svg'),
      ];
      expect(readGridAttributes(drawn)).toStrictEqual(
        readGridAttributes(reference),
      );
      expect(readGridAttributes(reference)).toStrictEqual([
        ['fill', 'none'],
        ['stroke', 'currentColor'],
        ['stroke-linecap', 'round'],
        ['stroke-linejoin', 'round'],
        ['stroke-width', '2'],
        ['viewBox', '0 0 24 24'],
      ]);
      expect(
        drawn?.querySelectorAll(
          '[fill], [stroke], [stroke-width], [stroke-linecap], [stroke-linejoin]',
        ),
      ).toHaveLength(0);
    },
  );

  it.each(iconsWithASubpath)(
    '$name is exported from the root, the Icons barrel and its own subpath',
    ({ Component, name }) => {
      expect(rootExports.get(name)).toBe(Component);
      expect(barrelExports.get(name)).toBe(Component);
      expect(packageManifest).toHaveProperty(
        ['exports', `./components/Icons/${name}`],
        `./src/components/Icons/${name}/index.ts`,
      );
    },
  );
});
