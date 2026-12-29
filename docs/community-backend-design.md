# MACROS Community — Backend and Product Design

Status: Phase 1 database foundation has been applied to the linked Supabase project. Community UI is not yet connected or exposed. The site remains closed and this work does not publish or deploy anything.

## Product principles
- A customer community, not a coach marketplace or coach-management product.
- Customer identity is tied to Supabase Auth. Community display names are separate from billing/profile data.
- Default visibility is members-only. No public indexing of customer posts.
- Joining groups, posting, commenting and reacting are customer actions. Moderation is a separate capability.
- Users can edit/delete their own content, report content, mute/block members and leave groups.
- Private progress measurements are never automatically posted to community. Sharing a milestone must be an explicit, separate action.

## Feature set
1. Community home: member feed, pinned announcements, followed groups, challenge highlights.
2. Posts: text, optional image attachment, edit/delete, audience scope, comments and reactions.
3. Groups: discoverable member groups, join/leave, group feed, group moderators.
4. Challenges: published challenge, eligibility, dates, rules, opt-in participation, check-ins and completion state.
5. Member controls: profile display name/avatar, mute/block, report, notification preferences.
6. Moderation: report queue, hide/remove content, suspend community access, audit trail and appeal path.
7. Safety: rate limits, upload validation, text length limits, spam controls, moderation status and admin review.

## Proposed relational model
- community_profiles: user_id PK/FK auth.users, display_name, avatar_path, bio, visibility, timestamps.
- community_groups: id, slug, name, description, visibility, created_by, status, timestamps.
- community_group_members: group_id, user_id, role (member, moderator, owner), joined_at; unique group/user.
- community_posts: id, author_id, nullable group_id, body, media_path, visibility, status (published, hidden, removed), timestamps.
- community_comments: id, post_id, author_id, body, status, timestamps.
- community_reactions: id, post_id, user_id, reaction_type, created_at; unique post/user/type.
- community_reports: id, reporter_id, target type/id, reason, details, status, reviewer id/time, resolution note.
- community_user_blocks: blocker_id, blocked_id, created_at; unique pair and no self-block.
- community_challenges: id, title, description, rules, starts_at, ends_at, status, created_by.
- community_challenge_members: challenge_id, user_id, joined_at, status; unique challenge/user.
- community_challenge_checkins: id, challenge_id, user_id, checkin_date, note, created_at; no weight/waist fields.
- community_moderation_actions: id, moderator_id, target type/id, action, reason, created_at.

## Access and RLS rules
- Enable RLS on every exposed community table.
- Authenticated users can read only published members-only content, and only if they are approved MACROS customers according to the server-side subscription/payment rule selected for launch.
- Authors can insert/update/delete only their own posts and comments. Updates must have both USING and WITH CHECK ownership predicates.
- Group feeds are readable only to active group members for private groups. Public-to-members groups are visible to signed-in eligible customers.
- Group membership changes must not allow a member to assign themselves moderator/owner. Role changes are restricted to group owners/moderators and a validated admin path.
- Reactions are one member's own rows only. Counts must not reveal hidden or inaccessible content.
- Reports are readable by reporter for their own submission and by authorised moderators; reporters cannot alter review outcomes.
- Blocks are visible only to the blocker; blocked members' content is filtered from the blocker's feed.
- Challenge membership and check-ins are self-owned. Challenge definitions are read-only to members.
- Moderation actions are restricted to trusted server-side roles; never trust user_metadata for moderator authorization.
- Storage buckets must be private, with object paths scoped to the authenticated user/group and strict upload limits. No public bucket for member uploads.

## Delivery sequence
1. Confirm exact approved-customer eligibility rule and moderator roles.
2. Create migration via Supabase CLI, review it, run advisors, and test every RLS policy with at least two customer accounts plus a moderator.
3. Build feed, post composer, comments, reactions, groups and member controls.
4. Add challenge enrollment/check-ins and moderation queue.
5. Verify blocked-user filtering, deleted/hidden content, storage access, rate limits and mobile UX.
6. Enable community navigation only after the migration and end-to-end tests pass.

## Important boundary
The existing customer_progress_logs table remains private. A community challenge check-in stores participation only; it must not read or expose weight, waist, food diary, subscription, delivery or payment details.


## Applied database foundation (2026-12-29)

Supabase migration ledger entries:
- `20261229082710` — `20261229_community_foundation`
- `20261229082743` — `20261229_community_policy_hardening`
- `20261229082827` — `20261229_community_foreign_key_indexes`

Tables created with RLS enabled (13):
- `community_profiles`, `community_groups`, `community_group_members`
- `community_posts`, `community_comments`, `community_reactions`
- `community_reports`, `community_user_blocks`, `community_member_suspensions`
- `community_challenges`, `community_challenge_members`, `community_challenge_checkins`
- `community_moderation_actions`

Access rules now enforced in Postgres:
- Community membership requires an active profile plus an active subscription with approved payment and current Bahrain-date validity. Existing admin/manager roles are exempt from subscription eligibility.
- Suspended accounts are denied community access. Admin/manager roles manage suspensions and the moderation audit.
- All community tables have RLS; no `anon` SELECT grants are present.
- Member posts, comments, reactions, reports, blocks and challenge participation are constrained to the signed-in user and visible content.
- Group feeds require membership. Only admins/managers can create groups and assign group moderator/owner roles; designated group moderators can moderate their own group content.
- Challenge check-ins contain only participation notes and dates; they do not store or expose weight, waist, food diary, subscription, payment or delivery information.

Validation completed:
- 13/13 community tables report RLS enabled; 43 policies are present.
- No anonymous SELECT grants on community tables.
- Transactional tests verified approved-member post creation, denial for an ineligible account, denial of group-feed visibility and group joining for an ineligible account, admin group creation, and suspension blocking. Test transactions were rolled back; no sample community content remains.
- Supabase security advisor reported no findings for the new private community helper functions. Existing unrelated security warnings remain elsewhere in the project.
- Performance advisor no longer reports unindexed community foreign keys or duplicate permissive community policies. Newly added indexes may be flagged as unused until real traffic exists.

Phase 1 limitations:
- No customer-facing Community page, feed UI, composer, group browser, challenge UI or moderation console is connected yet.
- No media uploads or public storage bucket have been enabled; `media_path` is reserved but text-only posting is the safe first implementation.
- No groups or challenges have been seeded; admins must create approved content before customers see anything.
- The production website remains hidden; this is database foundation only.
