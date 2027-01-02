/**
 * The markup every icon rendered before it moved onto IconBase, captured with
 * its default props and with the overrides the test passes. Attributes are
 * sorted by name, so the comparison ignores the order they were written in.
 */
export const capturedIconMarkup = {
  ArrowDownIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 5v14"></path><path d="M19 12l-7 7-7-7"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M12 5v14"></path><path d="M19 12l-7 7-7-7"></path></svg>',
  },
  ArrowUpIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 19V5"></path><path d="M5 12l7-7 7 7"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M12 19V5"></path><path d="M5 12l7-7 7 7"></path></svg>',
  },
  BarChartIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><line x1="12" x2="12" y1="20" y2="10"></line><line x1="18" x2="18" y1="20" y2="4"></line><line x1="6" x2="6" y1="20" y2="16"></line></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><line x1="12" x2="12" y1="20" y2="10"></line><line x1="18" x2="18" y1="20" y2="4"></line><line x1="6" x2="6" y1="20" y2="16"></line></svg>',
  },
  CalendarIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><rect height="16" rx="2" width="18" x="3" y="5"></rect><path d="M8 3v4"></path><path d="M16 3v4"></path><path d="M3 10h18"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><rect height="16" rx="2" width="18" x="3" y="5"></rect><path d="M8 3v4"></path><path d="M16 3v4"></path><path d="M3 10h18"></path></svg>',
  },
  CameraIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13" r="3.5"></circle></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><circle cx="12" cy="13" r="3.5"></circle></svg>',
  },
  CheckIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="10" viewBox="0 0 10 10" width="10" xmlns="http://www.w3.org/2000/svg"><path d="M1.5 5.5L4 8L8.5 2" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 10 10" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M1.5 5.5L4 8L8.5 2" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
  },
  ClockIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="M12 7v5l3.5 2"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="M12 7v5l3.5 2"></path></svg>',
  },
  CollapseAllIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M11 6h10"></path><path d="M11 12h10"></path><path d="M11 18h10"></path><path d="M3 5l3 3 3-3"></path><path d="M3 12h6"></path><path d="M3 19l3-3 3 3"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M11 6h10"></path><path d="M11 12h10"></path><path d="M11 18h10"></path><path d="M3 5l3 3 3-3"></path><path d="M3 12h6"></path><path d="M3 19l3-3 3 3"></path></svg>',
  },
  ColumnsOrderIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><rect fill="currentColor" height="6" rx="1" width="3" x="1.5" y="8"></rect><rect fill="currentColor" height="9" rx="1" width="3" x="6.5" y="5"></rect><rect fill="currentColor" height="12" rx="1" width="3" x="11.5" y="2"></rect><path d="M2 3L14 3" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"></path><path d="M11.5 1L14 3L11.5 5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 16 16" width="32" xmlns="http://www.w3.org/2000/svg"><rect fill="currentColor" height="6" rx="1" width="3" x="1.5" y="8"></rect><rect fill="currentColor" height="9" rx="1" width="3" x="6.5" y="5"></rect><rect fill="currentColor" height="12" rx="1" width="3" x="11.5" y="2"></rect><path d="M2 3L14 3" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"></path><path d="M11.5 1L14 3L11.5 5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
  },
  CopyIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><rect height="13" rx="2" width="13" x="9" y="9"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><rect height="13" rx="2" width="13" x="9" y="9"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
  },
  DisclosureIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><polyline points="9 6 15 12 9 18"></polyline></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><polyline points="9 6 15 12 9 18"></polyline></svg>',
  },
  EraserIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M11.5 3.5L12.5 2.5C13.05 1.95 13.95 1.95 14.5 2.5V2.5C15.05 3.05 15.05 3.95 14.5 4.5L13.5 5.5M11.5 3.5L5.5 9.5L3 12L1.5 14.5H6L7.5 12L13.5 5.5M11.5 3.5L13.5 5.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path><path d="M5.5 9.5L7.5 11.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 16 16" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M11.5 3.5L12.5 2.5C13.05 1.95 13.95 1.95 14.5 2.5V2.5C15.05 3.05 15.05 3.95 14.5 4.5L13.5 5.5M11.5 3.5L5.5 9.5L3 12L1.5 14.5H6L7.5 12L13.5 5.5M11.5 3.5L13.5 5.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path><path d="M5.5 9.5L7.5 11.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
  },
  ErrorIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path></svg>',
  },
  ExpandAllIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M11 6h10"></path><path d="M11 12h10"></path><path d="M11 18h10"></path><path d="M3 4l3 3 3-3"></path><path d="M3 10l3 3 3-3"></path><path d="M3 16l3 3 3-3"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M11 6h10"></path><path d="M11 12h10"></path><path d="M11 18h10"></path><path d="M3 4l3 3 3-3"></path><path d="M3 10l3 3 3-3"></path><path d="M3 16l3 3 3-3"></path></svg>',
  },
  EyeIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
  },
  EyeOffIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 11 7 11 7a13.16 13.16 0 0 1-1.67 2.68"></path><path d="M6.61 6.61A13.526 13.526 0 0 0 1 12s4 7 11 7a9.74 9.74 0 0 0 5.39-1.61"></path><path d="M2 2l20 20"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 11 7 11 7a13.16 13.16 0 0 1-1.67 2.68"></path><path d="M6.61 6.61A13.526 13.526 0 0 0 1 12s4 7 11 7a9.74 9.74 0 0 0 5.39-1.61"></path><path d="M2 2l20 20"></path></svg>',
  },
  FileTextIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" x2="8" y1="13" y2="13"></line><line x1="16" x2="8" y1="17" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" x2="8" y1="13" y2="13"></line><line x1="16" x2="8" y1="17" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
  },
  FilterIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M2 4H14M4 8H12M6 12H10" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 16 16" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M2 4H14M4 8H12M6 12H10" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
  },
  GlobeIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path></svg>',
  },
  GroupRowsIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M3 5h18"></path><path d="M7 10h14"></path><path d="M7 14h14"></path><path d="M3 19h18"></path><path d="M3 5v14"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M3 5h18"></path><path d="M7 10h14"></path><path d="M7 14h14"></path><path d="M3 19h18"></path><path d="M3 5v14"></path></svg>',
  },
  HomeIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
  },
  InfoIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>',
  },
  LifeBuoyIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4.5"></circle><path d="M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4.5"></circle><path d="M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4"></path></svg>',
  },
  LinkIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><rect height="7" rx="3.5" transform="rotate(-45 12 12)" width="12" x="1.5" y="8.5"></rect><rect height="7" rx="3.5" transform="rotate(-45 12 12)" width="12" x="10.5" y="8.5"></rect></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><rect height="7" rx="3.5" transform="rotate(-45 12 12)" width="12" x="1.5" y="8.5"></rect><rect height="7" rx="3.5" transform="rotate(-45 12 12)" width="12" x="10.5" y="8.5"></rect></svg>',
  },
  ListAllIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M8 6h13"></path><path d="M8 12h13"></path><path d="M8 18h13"></path><path d="M3 6h.01"></path><path d="M3 12h.01"></path><path d="M3 18h.01"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M8 6h13"></path><path d="M8 12h13"></path><path d="M8 18h13"></path><path d="M3 6h.01"></path><path d="M3 12h.01"></path><path d="M3 18h.01"></path></svg>',
  },
  ListCheckedIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M10 6h11"></path><path d="M10 12h11"></path><path d="M10 18h11"></path><path d="M3 6l2 2 4-4"></path><path d="M3 12l2 2 4-4"></path><path d="M3 18l2 2 4-4"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M10 6h11"></path><path d="M10 12h11"></path><path d="M10 18h11"></path><path d="M3 6l2 2 4-4"></path><path d="M3 12l2 2 4-4"></path><path d="M3 18l2 2 4-4"></path></svg>',
  },
  ListOrderedIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M6 3.5H14M6 8H14M6 12.5H14" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"></path><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="0.9"><path d="M2.15 3 3.25 2.3V5.05M2.15 5.05H4"></path><path d="M2.1 7.55C2.25 7.05 2.6 6.78 3.05 6.78 3.6 6.78 3.95 7.15 3.95 7.6 3.95 8.05 3.6 8.35 2.1 9.58H3.98"></path><path d="M2.15 11.65C2.35 11.4 2.7 11.28 3.05 11.28 3.6 11.28 3.9 11.6 3.9 11.95 3.9 12.35 3.55 12.6 3 12.6 3.6 12.6 4 12.9 4 13.33 4 13.8 3.6 14.1 3 14.1 2.65 14.1 2.3 14 2.1 13.7"></path></g></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 16 16" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M6 3.5H14M6 8H14M6 12.5H14" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"></path><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="0.9"><path d="M2.15 3 3.25 2.3V5.05M2.15 5.05H4"></path><path d="M2.1 7.55C2.25 7.05 2.6 6.78 3.05 6.78 3.6 6.78 3.95 7.15 3.95 7.6 3.95 8.05 3.6 8.35 2.1 9.58H3.98"></path><path d="M2.15 11.65C2.35 11.4 2.7 11.28 3.05 11.28 3.6 11.28 3.9 11.6 3.9 11.95 3.9 12.35 3.55 12.6 3 12.6 3.6 12.6 4 12.9 4 13.33 4 13.8 3.6 14.1 3 14.1 2.65 14.1 2.3 14 2.1 13.7"></path></g></svg>',
  },
  ListUncheckedIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M10 6h11"></path><path d="M10 12h11"></path><path d="M10 18h11"></path><rect height="5" rx="1" width="5" x="3" y="3.5"></rect><rect height="5" rx="1" width="5" x="3" y="9.5"></rect><rect height="5" rx="1" width="5" x="3" y="15.5"></rect></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M10 6h11"></path><path d="M10 12h11"></path><path d="M10 18h11"></path><rect height="5" rx="1" width="5" x="3" y="3.5"></rect><rect height="5" rx="1" width="5" x="3" y="9.5"></rect><rect height="5" rx="1" width="5" x="3" y="15.5"></rect></svg>',
  },
  LockIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><rect height="11" rx="2" ry="2" width="18" x="3" y="11"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><rect height="11" rx="2" ry="2" width="18" x="3" y="11"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
  },
  LogOutIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5"></path><path d="M21 12H9"></path><path d="m16 7 5 5-5 5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5"></path><path d="M21 12H9"></path><path d="m16 7 5 5-5 5"></path></svg>',
  },
  MaximizeIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L2 6M2 6H6M2 6V2M10 14L14 10M14 10H10M14 10V14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 16 16" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L2 6M2 6H6M2 6V2M10 14L14 10M14 10H10M14 10V14" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
  },
  MenuCloseIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>',
  },
  MenuIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>',
  },
  MinimizeIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M10 6L14 2M14 2H10M14 2V6M6 10L2 14M2 14H6M2 14L2 10" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 16 16" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M10 6L14 2M14 2H10M14 2V6M6 10L2 14M2 14H6M2 14L2 10" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
  },
  MonitorIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><rect height="14" rx="2" width="20" x="2" y="3"></rect><path d="M8 21h8"></path><path d="M12 17v4"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><rect height="14" rx="2" width="20" x="2" y="3"></rect><path d="M8 21h8"></path><path d="M12 17v4"></path></svg>',
  },
  MoonIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>',
  },
  MoreVerticalIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="12" viewBox="0 0 12 12" width="12" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="2" fill="currentColor" r="1"></circle><circle cx="6" cy="6" fill="currentColor" r="1"></circle><circle cx="6" cy="10" fill="currentColor" r="1"></circle></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 12 12" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="2" fill="currentColor" r="1"></circle><circle cx="6" cy="6" fill="currentColor" r="1"></circle><circle cx="6" cy="10" fill="currentColor" r="1"></circle></svg>',
  },
  PaidIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M22 10V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h7"></path><circle cx="12" cy="11" r="2.5"></circle><path d="M6 11h.01"></path><path d="m14.5 17.5 2.5 2.5 5-5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M22 10V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h7"></path><circle cx="12" cy="11" r="2.5"></circle><path d="M6 11h.01"></path><path d="m14.5 17.5 2.5 2.5 5-5"></path></svg>',
  },
  PanelLeftCloseIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><rect height="18" rx="2" width="18" x="3" y="3"></rect><path d="M9 3v18"></path><path d="m16 15-3-3 3-3"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><rect height="18" rx="2" width="18" x="3" y="3"></rect><path d="M9 3v18"></path><path d="m16 15-3-3 3-3"></path></svg>',
  },
  PanelLeftOpenIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><rect height="18" rx="2" width="18" x="3" y="3"></rect><path d="M9 3v18"></path><path d="m14 9 3 3-3 3"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><rect height="18" rx="2" width="18" x="3" y="3"></rect><path d="M9 3v18"></path><path d="m14 9 3 3-3 3"></path></svg>',
  },
  PinIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></svg>',
  },
  PinLeftIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(20 12 12)"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></g></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(20 12 12)"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></g></svg>',
  },
  PinOffIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M2 2l20 20"></path><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7"></path><path d="M15 6a1 1 0 0 0 1-1 2 2 0 0 0-4-2"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M2 2l20 20"></path><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7"></path><path d="M15 6a1 1 0 0 0 1-1 2 2 0 0 0-4-2"></path></svg>',
  },
  PinRightIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-20 12 12)"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></g></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-20 12 12)"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path></g></svg>',
  },
  PlusIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><line x1="12" x2="12" y1="5" y2="19"></line><line x1="5" x2="19" y1="12" y2="12"></line></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><line x1="12" x2="12" y1="5" y2="19"></line><line x1="5" x2="19" y1="12" y2="12"></line></svg>',
  },
  PriceTagIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M3 7a2 2 0 0 1 2-2h10l6 7-6 7H5a2 2 0 0 1-2-2z"></path><circle cx="15.5" cy="12" r="1.5"></circle></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M3 7a2 2 0 0 1 2-2h10l6 7-6 7H5a2 2 0 0 1-2-2z"></path><circle cx="15.5" cy="12" r="1.5"></circle></svg>',
  },
  ReceiptIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 2h10a2 2 0 0 1 2 2v17l-3.5-2-3.5 2-3.5-2L5 21V4a2 2 0 0 1 2-2z"></path><path d="M9 7h6"></path><path d="M9 11h6"></path><path d="M9 15h4"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M7 2h10a2 2 0 0 1 2 2v17l-3.5-2-3.5 2-3.5-2L5 21V4a2 2 0 0 1 2-2z"></path><path d="M9 7h6"></path><path d="M9 11h6"></path><path d="M9 15h4"></path></svg>',
  },
  RefreshIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M2 8C2 4.69 4.69 2 8 2C10.21 2 12.1 3.26 13.08 5.08M14 8C14 11.31 11.31 14 8 14C5.79 14 3.9 12.74 2.92 10.92" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path><path d="M13 2V5.08H9.92" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path><path d="M3 14V10.92H6.08" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 16 16" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M2 8C2 4.69 4.69 2 8 2C10.21 2 12.1 3.26 13.08 5.08M14 8C14 11.31 11.31 14 8 14C5.79 14 3.9 12.74 2.92 10.92" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path><path d="M13 2V5.08H9.92" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path><path d="M3 14V10.92H6.08" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg>',
  },
  RestoreIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M4 5v5h5"></path><path d="M4.6 10A8 8 0 1 1 4 14"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M4 5v5h5"></path><path d="M4.6 10A8 8 0 1 1 4 14"></path></svg>',
  },
  SettingsIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
  },
  SortAscIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="12" viewBox="0 0 12 12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M6 3L10 8H2L6 3Z" fill="currentColor"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 12 12" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M6 3L10 8H2L6 3Z" fill="currentColor"></path></svg>',
  },
  SortClearIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="12" viewBox="0 0 12 12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L9 5H3L6 2Z" fill="currentColor" opacity="0.3"></path><path d="M6 10L3 7H9L6 10Z" fill="currentColor" opacity="0.3"></path><line stroke="currentColor" stroke-linecap="round" stroke-width="1.5" x1="2.5" x2="9.5" y1="9.5" y2="2.5"></line></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 12 12" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L9 5H3L6 2Z" fill="currentColor" opacity="0.3"></path><path d="M6 10L3 7H9L6 10Z" fill="currentColor" opacity="0.3"></path><line stroke="currentColor" stroke-linecap="round" stroke-width="1.5" x1="2.5" x2="9.5" y1="9.5" y2="2.5"></line></svg>',
  },
  SortDescIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="12" viewBox="0 0 12 12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M6 9L2 4H10L6 9Z" fill="currentColor"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 12 12" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M6 9L2 4H10L6 9Z" fill="currentColor"></path></svg>',
  },
  SortNeutralIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="12" viewBox="0 0 12 12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L9 5H3L6 2Z" fill="currentColor" opacity="0.5"></path><path d="M6 10L3 7H9L6 10Z" fill="currentColor" opacity="0.5"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-width="3" viewBox="0 0 12 12" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M6 2L9 5H3L6 2Z" fill="currentColor" opacity="0.5"></path><path d="M6 10L3 7H9L6 10Z" fill="currentColor" opacity="0.5"></path></svg>',
  },
  SuccessIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>',
  },
  SunIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>',
  },
  UngroupRowsIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M3 5h18"></path><path d="M7 10h14"></path><path d="M7 14h14"></path><path d="M3 19h18"></path><path d="M3 5v14"></path><path d="M20 4L4 20"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M3 5h18"></path><path d="M7 10h14"></path><path d="M7 14h14"></path><path d="M3 19h18"></path><path d="M3 5v14"></path><path d="M20 4L4 20"></path></svg>',
  },
  UserIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
  },
  UsersIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M16 3a4 4 0 0 1 0 8"></path><path d="M18 15a3 3 0 0 1 3 3v3"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M16 3a4 4 0 0 1 0 8"></path><path d="M18 15a3 3 0 0 1 3 3v3"></path></svg>',
  },
  WalkInIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="4" r="2"></circle><path d="M13 9l-3 6 4 2.5V22"></path><path d="M10 15l-3 7"></path><path d="M7 13l1.5-3.5L13 9l2.5 3 3 1"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="4" r="2"></circle><path d="M13 9l-3 6 4 2.5V22"></path><path d="M10 15l-3 7"></path><path d="M7 13l1.5-3.5L13 9l2.5 3 3 1"></path></svg>',
  },
  WarningIcon: {
    default:
      '<svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>',
    overridden:
      '<svg aria-hidden="true" class="icon-probe" fill="none" height="32" stroke="red" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24" width="32" xmlns="http://www.w3.org/2000/svg"><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>',
  },
};
