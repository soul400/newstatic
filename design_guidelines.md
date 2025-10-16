# تصميم لوحة تحكم المسابقات الذكية
## Design Guidelines

### Design Approach
**System-Based Approach**: Inspired by modern productivity dashboards (Linear, Vercel, Notion) with emphasis on data clarity and Arabic RTL support. The design prioritizes information density, quick scanning, and efficient task completion while maintaining visual appeal through subtle accents and purposeful whitespace.

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary)**
- Background Primary: `222 15% 10%` (deep charcoal)
- Background Secondary: `222 15% 14%` (elevated surfaces)
- Background Tertiary: `222 12% 18%` (cards, panels)
- Text Primary: `210 20% 98%` (high contrast white)
- Text Secondary: `210 10% 70%` (muted text)
- Text Tertiary: `210 8% 50%` (subtle labels)

**Accent Colors**
- Primary Blue (Neon): `210 100% 60%` (CTAs, active states)
- Primary Blue Muted: `210 80% 50%` (hover states)
- Success: `142 71% 45%` (validation, positive metrics)
- Warning: `38 92% 50%` (alerts, medium priority)
- Error: `0 84% 60%` (errors, critical alerts)
- Info: `199 89% 48%` (informational highlights)

**Data Visualization Palette**
- Chart 1: `210 100% 60%` (primary blue)
- Chart 2: `142 71% 45%` (success green)
- Chart 3: `271 81% 56%` (purple)
- Chart 4: `38 92% 50%` (warning amber)
- Chart 5: `199 89% 48%` (cyan)

---

### B. Typography

**Font Families**
- Primary: 'Cairo', sans-serif (Arabic optimized, weights: 400, 500, 600, 700)
- Monospace: 'IBM Plex Mono', monospace (for numbers, data)

**Type Scale**
- Display: text-5xl font-bold (40px) - Page headers
- Heading 1: text-3xl font-semibold (30px) - Section titles
- Heading 2: text-2xl font-semibold (24px) - Card headers
- Heading 3: text-xl font-medium (20px) - Subsections
- Body Large: text-lg font-normal (18px) - Important content
- Body: text-base font-normal (16px) - Standard text
- Body Small: text-sm font-normal (14px) - Secondary info
- Caption: text-xs font-medium (12px) - Labels, metadata

**Arabic-Specific Adjustments**
- Line height: 1.8 (increased for Arabic readability)
- Letter spacing: normal (no tracking adjustments)
- RTL direction: dir="rtl" on all containers

---

### C. Layout System

**Spacing Primitives**
- Core units: 4, 8, 16, 24, 32, 48 (px-1, px-2, px-4, px-6, px-8, px-12)
- Component padding: p-6 (24px) for cards
- Section padding: py-8 (32px) for page sections
- Grid gaps: gap-6 (24px) between elements

**Container Widths**
- Dashboard: Full width with max-w-screen-2xl mx-auto
- Content sections: max-w-7xl
- Forms: max-w-2xl
- Modals: max-w-4xl

**Grid Patterns**
- KPI Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Category Management: grid-cols-1 gap-6 (full-width table)
- Charts: grid-cols-1 lg:grid-cols-2 gap-6

---

### D. Component Library

**Navigation**
- Sidebar (Right-aligned for RTL):
  - Width: w-64 (256px)
  - Background: bg-secondary (elevated)
  - Active item: Neon blue bar (border-r-4) + blue background tint
  - Icons: Heroicons (24px)
  - Grouped sections with subtle dividers

**Cards & Panels**
- Background: bg-tertiary
- Border: border border-white/10
- Rounded: rounded-xl (12px)
- Shadow: shadow-lg with subtle glow on hover
- Padding: p-6

**Data Tables**
- Header: bg-secondary with sticky positioning
- Rows: Alternating subtle bg on hover (bg-white/5)
- Borders: border-b border-white/10
- RTL alignment: text-right for Arabic columns
- Cell padding: px-6 py-4
- Actions column: Left-aligned (RTL)

**Buttons**
- Primary: bg-blue text-white rounded-lg px-6 py-3 font-medium
- Secondary: bg-secondary text-primary border border-white/20
- Ghost: text-blue hover:bg-blue/10
- Icon buttons: rounded-lg p-2 hover:bg-white/10

**Form Inputs**
- Background: bg-secondary
- Border: border border-white/20 focus:border-blue
- Text: text-primary
- Placeholder: text-tertiary
- Padding: px-4 py-3
- Rounded: rounded-lg
- RTL: text-right placeholder:text-right

**Alerts & Notifications**
- Toast style: Fixed bottom-left (RTL), slide-in animation
- Background: bg-tertiary border-r-4 (colored by severity)
- Icons: Status-specific (error, success, warning, info)
- Dismissible with X button

**Charts**
- Library: Recharts for React
- Background: Transparent (inherits card bg)
- Grid: Subtle white/10 gridlines
- Tooltips: Dark bg with white text
- Legend: Bottom placement, horizontal
- Responsive: Maintain aspect ratio

**KPI Cards**
- Icon container: rounded-lg bg-blue/20 p-3
- Value: text-3xl font-bold text-primary
- Label: text-sm text-secondary
- Change indicator: Small badge (+/-% in green/red)
- Trend sparkline: Minimal line chart (optional)

---

### E. Animations

**Purposeful Motion Only**
- Page transitions: Fade-in (300ms ease-out)
- Hover states: Scale 1.02 (150ms ease)
- Chart animations: Progressive reveal on load (500ms)
- Loading states: Skeleton screens with subtle pulse
- Modals: Scale + fade entrance/exit
- **No**: Excessive parallax, continuous animations, decorative motion

---

## RTL-Specific Implementation

**Critical RTL Adjustments**
- All containers: `dir="rtl"`
- Flexbox: Use `justify-start` (becomes right-aligned)
- Text alignment: `text-right` by default
- Icons: Mirror directional icons (arrows, chevrons)
- Sidebar: Position on right side
- Forms: Labels above inputs (avoid left/right)
- Tables: Action columns on left (visual start in RTL)

---

## Section-Specific Designs

### Dashboard (Homepage)
- **Top Bar**: App name + user menu (left side in RTL)
- **KPI Row**: 4 cards (إجمالي الفئات، إجمالي الأسئلة، متوسط المستويات، نسبة الأسئلة المجانية)
- **Alert Panel**: Prominent card showing critical alerts with colored indicators
- **Charts Section**: 2-column grid (توزيع الأسئلة حسب الفئات - Bar, توزيع المستويات - Pie)
- **Recent Activity**: Table of latest category updates

### إدارة الفئات (Category Management)
- **Header**: Title + "إضافة فئة جديدة" button
- **Upload Area**: Drag-and-drop zone for Excel/CSV with file type indicators
- **Categories Table**: Full-width table (Name, Total Questions, 300/600/900 counts, Free Questions, Last Update, Actions)
- **Inline Editing**: Click-to-edit category names
- **Bulk Actions**: Checkbox selection with action bar

### المساعد الذكي (AI Assistant)
- **Suggestion Cards**: Stacked list with expand/collapse
- **Analysis Panel**: Charts showing error patterns
- **Action Items**: Checklist format with priority badges

### التقارير (Reports)
- **Filter Panel**: Collapsible sidebar with date range, category filters
- **Export Options**: Buttons for Excel/PDF export
- **Visualization Grid**: Multiple chart types showcasing data insights

### الإعدادات (Settings)
- **Tabs**: Horizontal tab navigation (الفئات، المظهر، اللغة)
- **Form Sections**: Grouped inputs with clear headings
- **Save States**: Persistent "حفظ التغييرات" button

---

## Images

**Not Applicable**: This is a utility dashboard without hero sections or marketing imagery. All visual elements are data-driven (charts, tables, icons).

---

## Quality Standards

- **Consistency**: Reuse spacing values (4, 8, 16, 24, 32)
- **Hierarchy**: Clear size/weight differences between heading levels
- **Contrast**: WCAG AA minimum (4.5:1 for text)
- **Performance**: Lazy-load charts, virtualize long tables
- **Responsiveness**: Mobile-first with md: and lg: breakpoints
- **Accessibility**: Proper ARIA labels for Arabic screen readers, keyboard navigation