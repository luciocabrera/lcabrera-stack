---
title: Navigation
description: Link, NavLink, useNavigate, redirect, and programmatic navigation
tags: [navigation, Link, NavLink, useNavigate, redirect, prefetch]
---

# Navigation

## Overview

React Router provides several ways to navigate between routes.

## Link Component

Basic navigation:

```tsx
import { Link } from 'react-router';

const Nav = () => {
  return (
    <nav>
      <Link to='/'>Home</Link>
      <Link to='/about'>About</Link>
      <Link to='/products/123'>Product</Link>
    </nav>
  );
};
```

### Link Props

- `to` - Destination path (string or object)
- `replace` - Replace current history entry instead of pushing
- `state` - Pass state to the destination
- `prefetch` - `"none"`, `"intent"`, `"render"`, `"viewport"`

```tsx
<Link to='/dashboard' replace state={{ from: 'home' }} prefetch='intent'>
  Dashboard
</Link>
```

## NavLink Component

Link with active/pending state awareness:

```tsx
import { NavLink } from 'react-router';

const Nav = () => {
  return (
    <nav>
      <NavLink
        to='/'
        end
        className={({ isActive }) => (isActive ? 'active' : '')}
      >
        Home
      </NavLink>

      <NavLink
        to='/products'
        className={({ isActive, isPending }) =>
          isPending ? 'pending' : isActive ? 'active' : ''
        }
      >
        Products
      </NavLink>
    </nav>
  );
};
```

### NavLink Props

- `end` - Only match if the path is exact (not just a prefix)
- `className` - String or function receiving `{ isActive, isPending }`
- `style` - Object or function receiving `{ isActive, isPending }`
- `children` - Can be a function receiving `{ isActive, isPending }`

```tsx
<NavLink to='/messages'>
  {({ isActive, isPending }) => (
    <span>Messages {isPending && <Spinner />}</span>
  )}
</NavLink>
```

## View Transitions

Put `viewTransition` on a link when the change of page should read as motion: a
list item that opens its detail page, and the link back. Leave it off links that
change only a filter, a sort or a page number, where the reader is still on the
same page.

```tsx
<Link to={`/stories/${story.id}`} viewTransition>
  {story.title}
</Link>
```

`useViewTransitionState(to)` is true while the page changes to or from `to`, the
same string the link takes. Use it to name only the item being opened. The
matching element on the detail page has the same name all the time:

```tsx
import * as stylex from '@stylexjs/stylex';
import { pageTransitionStyles } from '@lcabrera/ui/design-system/tokens/pageTransition.stylex';
import { Link, useViewTransitionState } from 'react-router';

export const StoryCard = ({ story }: StoryCardProps) => {
  const to = `/stories/${story.id}`;
  const isChangingPage = useViewTransitionState(to);

  return (
    <Link to={to} viewTransition>
      <img
        alt=''
        src={story.photo}
        {...stylex.props(
          isChangingPage && pageTransitionStyles.shared(`story-${story.id}`),
        )}
      />
      {story.title}
    </Link>
  );
};

export const StoryPhoto = ({ story }: StoryPhotoProps) => (
  <img
    alt=''
    src={story.photo}
    {...stylex.props(pageTransitionStyles.shared(`story-${story.id}`))}
  />
);
```

`pageTransitionStyles` comes with `@lcabrera/ui`, so do not write
`::view-transition-*` rules or a CSS file. Put `pageTransitionStyles.root` on
`<html>` through `AppDocument`'s `customStylex`: it is what turns the animation
off under `prefers-reduced-motion: reduce`. `still(name)` keeps a header both
pages have from fading. The full recipe is in that package's README, under "A
list item that grows into the page it opens".

Without that package, set `viewTransitionName` on the two elements yourself, and
`animation-duration: 0s` on `::view-transition-group(*)` under
`prefers-reduced-motion: reduce`. The browser cross-fades there by default.

- Two elements with one name on the same page make the browser skip the
  transition.
- A browser without view transitions changes page at once, so no fallback is
  needed.

## useNavigate Hook

Programmatic navigation:

```tsx
import { useNavigate } from 'react-router';

const LogoutButton = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return <button onClick={handleLogout}>Logout</button>;
};
```

### Navigate Options

```tsx
const navigate = useNavigate();

// Basic navigation
navigate('/dashboard');

// Replace history entry
navigate('/login', { replace: true });

// Pass state
navigate('/checkout', { state: { cartId: 'abc' } });

// Go back/forward
navigate(-1); // Back
navigate(1); // Forward
```

## redirect Function

Redirect from loaders and actions:

```tsx
import { redirect } from 'react-router';

export const loader = async ({ request }: Route.LoaderArgs) => {
  const user = await getUser(request);

  if (!user) {
    throw redirect('/login');
  }

  return user;
};

export const action = async ({ request }: Route.ActionArgs) => {
  await createProject(request);
  return redirect('/projects');
};
```

### Redirect with Status

```tsx
// Temporary redirect (302, default)
throw redirect('/new-location');

// Permanent redirect (301)
throw redirect('/new-location', { status: 301 });
```

## Form Navigation

Forms with `method="get"` navigate with search params:

```tsx
import { Form } from 'react-router';

const SearchForm = () => {
  return (
    <Form method='get' action='/search'>
      <input type='text' name='q' />
      <button type='submit'>Search</button>
    </Form>
  );
};
// Navigates to /search?q=...
```

## Relative Navigation

Paths are relative to the current route:

```tsx
// If current URL is /products/123

<Link to="reviews">     // → /products/123/reviews
<Link to="../456">      // → /products/456
<Link to="..">          // → /products
```

Use `relative="path"` for path-based relativity instead of route-based:

```tsx
<Link to=".." relative="path">
```

## Accessing Location State

Read state passed during navigation:

```tsx
import { useLocation } from 'react-router';

const Checkout = () => {
  const location = useLocation();
  const { from } = location.state || {};

  return (
    <div>
      <h1>Checkout</h1>
      {from && <Link to={from}>Go back</Link>}
    </div>
  );
};
```

## Scroll Restoration

`<ScrollRestoration />` (in root) handles scroll position automatically.

Prevent scroll reset on specific links:

```tsx
<Link to='/products' preventScrollReset>
  Products
</Link>
```
