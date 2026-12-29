# MACROS Community database rollout

Date: 2026-12-29  
Supabase project: `bzgrctwyhionpxahckie`  
Status: Phase 1 database foundation applied; customer UI remains unconnected.

## Migration ledger
- `20261229082710` — `20261229_community_foundation`
- `20261229082743` — `20261229_community_policy_hardening`
- `20261229082827` — `20261229_community_foreign_key_indexes`

## Database objects
13 public tables created with RLS enabled:
`community_profiles`, `community_groups`, `community_group_members`, `community_posts`, `community_comments`, `community_reactions`, `community_reports`, `community_user_blocks`, `community_member_suspensions`, `community_challenges`, `community_challenge_members`, `community_challenge_checkins`, `community_moderation_actions`.

The `private` schema contains two restricted authorization helpers:
- `private.is_community_eligible()`
- `private.is_community_moderator(uuid)`

## Authorization
- Members require `profiles.account_status = 'active'`, `subscriptions.status = 'active'`, `subscriptions.payment_status = 'approved'`, and a current subscription date window using Asia/Bahrain date.
- Existing `admin` and `manager` roles bypass subscription eligibility and can moderate.
- Active suspensions deny Community eligibility.
- Community tables grant no access to `anon`; authenticated access is row-filtered by RLS.
- Group posts require active membership. Group moderator/owner roles can only be assigned through admin/manager authorization.
- Progress measurements remain in `customer_progress_logs` and are not referenced by Community tables.

## Verification
- 13 of 13 Community tables have RLS enabled.
- 43 Community RLS policies exist.
- Zero Community tables grant `anon` SELECT.
- Test transactions verified: eligible-member post insertion, ineligible-user denial, ineligible-user group-feed denial, ineligible-user group-join denial, admin group creation, and suspension denial.
- Test transactions were rolled back. Counts after testing: 0 posts, 0 groups, 0 challenges.
- No Community-related findings remained in the Security Advisor. The project still has pre-existing warnings unrelated to this feature.
- No unindexed Community foreign keys or duplicate permissive Community policies remained in the Performance Advisor.

## Not yet implemented
- Customer Community page/feed/composer/comments/reactions UI.
- Group browser, challenge UI and moderation console.
- Media upload/storage policies. Posting is text-only until private media storage is implemented.
- Seed groups or challenges.
- Website deployment or reopening.