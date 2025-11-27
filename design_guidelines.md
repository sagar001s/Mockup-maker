# AI Mockup Maker - Design Guidelines

## Design Approach

**Selected System:** Fluent Design principles adapted for a professional productivity tool
**Rationale:** This is a utility-focused application requiring efficiency, clarity, and professional polish. Users need to quickly upload, edit, and preview mockups without distraction.

**Core Principles:**
- Clarity over decoration
- Workflow efficiency
- Professional tool aesthetic
- Spatial organization for complex controls

---

## Typography System

**Primary Font:** Inter (Google Fonts)
**Secondary Font:** JetBrains Mono (for technical labels/values)

**Hierarchy:**
- Tool Title: text-2xl font-semibold (24px)
- Section Headers: text-lg font-semibold (18px)
- Control Labels: text-sm font-medium (14px)
- Helper Text: text-xs text-gray-600 (12px)
- Button Text: text-sm font-medium (14px)
- Numerical Values: text-sm font-mono (14px)

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, h-8, etc.)

**Application Structure:**
Three-column layout for desktop:
- Left Sidebar (w-80): Upload controls, logo library, quick actions
- Center Canvas (flex-1): Product preview area with zoom controls
- Right Panel (w-96): Imprint controls, positioning, effects settings

Mobile: Single column stack with sticky canvas preview

**Container Strategy:**
- Main workspace: Full viewport height with no scroll (h-screen)
- Scrollable panels: Individual sidebars scroll independently
- Canvas: Fixed aspect ratio container with pan/zoom

---

## Component Library

### Navigation & Header
**Top Bar (h-16):**
- Logo/brand (left, px-6)
- Tier indicator badge: "Free Tier" or "Premium" (center)
- Account/settings icon (right, px-6)
- Subtle border-b

### Upload Zones
**Product Upload Card:**
- Dashed border (border-2 border-dashed)
- Large dropzone area (min-h-48)
- Icon above text (upload icon from Heroicons)
- "Drop product image or click to browse" text
- Supported formats text below (text-xs)

**Logo Upload Card:**
- Compact version (min-h-32)
- Supports PNG/SVG/EPS badge
- Thumbnail preview grid once uploaded (grid-cols-3 gap-2)

### Control Panels

**Imprint Method Selector:**
- Dropdown with visual preview icons
- 8 methods listed with small effect thumbnails
- Selected method highlighted with accent border
- "Recommended" tag for AI-suggested method

**Position Controls:**
- Grouped button cluster: Move/Scale/Rotate/Center/Reset
- Icon buttons (w-10 h-10) with tooltips
- Active state shows which tool is selected

**Sliders:**
- Scale: Range 10-200% with numerical display
- Rotation: -180° to 180° with degree indicator
- Opacity: 0-100% with preview
- Label above, value display (font-mono) on right

**Multi-Surface Selector (when detected):**
- Visual thumbnail grid showing product angles
- Front/Back/Side/Top labels
- Click to switch active surface
- Current surface highlighted

### Canvas Area

**Preview Container:**
- Centered product display with realistic shadows
- Zoom controls: + / - / Fit to screen (bottom-right floating)
- Grid toggle for alignment assistance
- Export quality indicator (top-right badge)

**Logo Manipulation:**
- Draggable with visible bounding box when selected
- Corner resize handles (w-3 h-3 circles)
- Rotation handle above center
- Snap guides appear on alignment (dashed lines)

### Action Buttons

**Primary Actions:**
- "Generate Preview" button (prominent, full width in panel)
- "Export Mockup" (secondary prominence)
- "Upgrade to Premium" (when in free tier, subtle placement)

**Secondary Actions:**
- Reset position, Clear logo, Change product (icon buttons)

### Status & Feedback

**Processing Indicators:**
- Linear progress bar during AI shape detection
- Spinner with "Analyzing product shape..." text
- Success checkmark with "Product ready" confirmation

**Tier Limitations Banner:**
- Soft-bordered notice when free tier hits limits
- "Upgrade for multi-surface detection" with learn more link

---

## Interaction Patterns

**Drag & Drop:**
- Cursor changes to move icon over draggable elements
- Ghost preview follows cursor during drag
- Drop zones highlight on hover

**Canvas Interactions:**
- Click logo to select (shows manipulation handles)
- Click background to deselect
- Shift+drag to constrain proportions
- Alt+drag to rotate

**Keyboard Shortcuts:**
- Arrow keys: Move logo by 1px
- Shift+arrows: Move by 10px
- [ / ]: Rotate ±5°
- Ctrl+Z: Undo

---

## Responsive Breakpoints

**Desktop (lg: 1024px+):**
- Three-column layout
- All panels visible simultaneously
- Full-featured controls

**Tablet (md: 768px):**
- Two-column: Canvas + collapsible side panel
- Tab navigation between upload/controls/effects

**Mobile (base):**
- Single column stack
- Canvas sticky at top during scroll
- Accordion sections for controls
- Bottom sheet for quick actions

---

## Animations

**Minimal, purposeful only:**
- Button hover: Slight scale (scale-105)
- Panel transitions: Slide in/out (300ms ease)
- Logo selection: Subtle border pulse once
- No scroll animations, no background effects

---

## Images & Icons

**Icons:** Heroicons (outline style for tools, solid for states)
**Product Thumbnails:** Display uploaded product with alpha transparency maintained
**Logo Preview:** Show uploaded logo at actual dimensions in sidebar
**Effect Previews:** Small 32x32 sample showing each imprint method

---

## Accessibility

- All controls keyboard navigable
- ARIA labels on icon-only buttons
- Focus indicators (ring-2 ring-offset-2)
- Color contrast ratios meet WCAG AA
- Screen reader announcements for AI processing status
- Alt text for all preview images