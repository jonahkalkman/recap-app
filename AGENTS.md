# AGENTS.md

Guidance for coding agents working on Recap, an Expo (SDK 54) and Supabase photo app. See [README.md](README.md) for setup and features, and [BUILD.md](BUILD.md) for builds.

## Check your work

Run both after every change; they should finish without errors or warnings:

```bash
npx tsc --noEmit
npm run lint
```

There are no automated tests. Check UI changes in a simulator, and check anything with a text field with the on-screen keyboard open. If you can't run something, say so.

## Where code goes

- `app/`: screens and routes only. Keep them thin: compose components, hooks and `lib` functions.
- `lib/`: Supabase queries, uploads, formatting and other logic without UI. Put new queries here, not in screens or components. Some older code still queries from hooks and `app/`.
- `hooks/`: React state and data loading. Lists that reload when a screen gets focus use `useFocusedList`.
- `components/<feature>/`: UI for one feature. `components/ui/` is for pieces shared across features; look there before building a new one.
- `constants/`: `Colors`, `Fonts`, layout sizes and `Links`. Don't hard-code these values in components.
- `types/index.ts`: types shared between files.

## Conventions

- Strict TypeScript. Import with the `@/` alias; `./` is fine within a folder.
- Style with `StyleSheet.create` at the bottom of the file.
- Use `Colors` from `@/constants/colors`. `@/constants/theme` is deprecated.
- **Look:** screens are wrapped in `Screen`, and text uses `TextStyles`. Cream (`background.paper`) marks primary buttons and selected items; green (`accent.primary`) is only for open recaps and accepted friends. Buttons are `Button` or `IconButton`, and framed photos are `Polaroid`.
- **Motion:** use `Appear` for content that fades in, `PressableScale` for anything tappable, and the springs and timings in `constants/motion.ts`. Don't put `entering` on a view that already has a `transform`; wrap it instead.
- Icons come from `phosphor-react-native`.
- React 19: pass `ref` as a normal prop, not through `forwardRef`.
- The React Compiler is on, so add `useMemo` or `useCallback` only when something needs a stable reference, such as an effect or `useFocusEffect`.
- Comments explain why, not what.

## Things to know

- **Recap types:** current recaps have a `title` and `closes_at`. Older monthly ones have only `month` and `year`. Code that reads recaps must handle both.
- **Glass:** sheets use Liquid Glass on iOS 26 and up, blur on older iOS and a solid color on Android (`SheetBackground`). Use `Colors.glass.control` for controls on top of it. `expo-blur` and `expo-glass-effect` are native, so they need a new build.
- **Sheets:** build them with `RecapSheet`, and use `RecapNameInput` or `BottomSheetTextInput` for text fields. With a plain `TextInput`, the keyboard covers the field.
- **Uploads:** save the new file and its database record first, then delete the old file. Remove the upload if the record fails.
- **Deep links:** the scheme is `recapapp://`. Build links with `Linking.createURL`, never by hand. `recapapp://profile/<username>` opens Friends with that search.
- **Tabs:** every file in `app/(tabs)/` becomes a tab. Hide one with `href: null` in `_layout.tsx`.
- **Version:** the app version lives in `app.config.js`, not `package.json`. It is also the runtime version for EAS updates.
- **Native projects:** `ios/` and `android/` are generated and ignored by git. Change `app.config.js` or add a plugin in `plugins/`.
- **Pod versions:** `plugins/with-min-pod-deployment-target.js` keeps builds working on Xcode 27. Don't remove it without testing a clean iOS build.
- **Database:** record schema changes in `supabase-schema.sql`; they are run by hand in Supabase. The `profiles` and `friendships` tables and `get_friends_of_friend` exist only in Supabase, not in that file.

## Unfinished on purpose

Leave these alone unless asked:

- "Join a Recap" opens the Plan sheet, "Schedule Recap" saves nothing and "Show QR" does nothing.
- `StartRecapSheet`, `HomeActions` and `use-recap-reactions` aren't used yet.

## Don't

- Run `npm run reset-project`. It is a leftover from the Expo template that moves or deletes the app's source folders.
- Put private keys in `.env`. It is tracked by git, and `EXPO_PUBLIC_` values ship inside the app.
- Test against real user data. Use a test account or mock the Supabase client.
