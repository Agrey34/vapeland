---
Task ID: 7
Agent: Main Developer
Task: Create Audit Log admin UI component and integrate it into navigation

Work Log:
- Added `AuditLogEntry` interface to `/home/z/my-project/src/modules/admin/types.ts`
- Added `AuditLogEntry` to imports in `api-client.ts` and added `fetchAuditLogs` API function at the end
- Created `/home/z/my-project/src/modules/admin/components/AuditLogView.tsx` — full-featured audit log viewer with:
  - Filters bar: search input, entity Select, action Select (all update query params and refetch)
  - Table with columns: Timestamp, User, Role, Action, Entity, Entity ID (truncated), Details, IP Address
  - Action badges (create=green, update=blue, delete=red, login=purple, logout=zinc, status_change=orange)
  - Entity badges with subtle colors
  - Role badges (same pattern as AdminLayout)
  - JSON detail parsing with key-value display
  - Custom scrollbar styling, pagination, loading skeletons, empty state
  - Responsive column hiding (md, lg, xl breakpoints)
  - Framer Motion entry animation
- Updated `AdminLayout.tsx`: added `ScrollText` import and nav item `{ section: "audit-logs", label: "Audit Log", icon: ScrollText }` after users
- Updated `page.tsx`: imported `AuditLogView` and added `case "audit-logs": return <AuditLogView />` after users case
- Updated `DashboardView.tsx`:
  - Added `formatDistanceToNow` to date-fns import
  - Added `fetchAuditLogs` and `AuditLogEntry` imports
  - Added `cn` utility import
  - Created `RecentActivityList` component with compact list format (action badge, entity, username, relative time)
  - Added `useQuery` for recent audit logs with 30s refetch interval
  - Changed bottom grid from `lg:grid-cols-2` to `lg:grid-cols-3`

Stage Summary:
- ESLint passes with 0 errors (2 pre-existing warnings from React Hook Form in other files)
- Dev server compiles successfully with no errors
- All changes follow existing code patterns (matching UserManager, DashboardView style)
- The `audit-logs` section was already in the AdminSection type and RBAC config