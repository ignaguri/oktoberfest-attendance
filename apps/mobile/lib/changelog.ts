import { Platform } from "react-native";

export const changelog: Record<string, string[]> = {
  "1.14.0": [
    "Start a crew in two taps and let your friends scan the QR to join",
    "Open a group invite before you have an account, and it's still there after you sign up",
    "Friends see you move on the map while you share your location, and Check In on the map works again",
  ],
  "1.13.0": [
    "Play Biergarten Rush, our waiter game: pour, carry and serve before your guests lose patience",
    ...(Platform.OS === "ios" ? ["The app now fits the iPhone Duo, folded and unfolded"] : []),
  ],
  "1.10.0": [
    "Your festival Wrapped: relive it as a story and share the cards, with a countdown on Home and past ones in your Profile",
    "Tag friends in your photos, and get notified when someone reacts to yours",
    "Beer photos you take in the app are also saved to your phone's gallery",
    "An endless Home feed with bigger, tappable items",
  ],
  "1.9.1": [
    "Your festival progress on Home: streak, tents, photos and how you compare with your last festival",
    "The Groups tab is now Social, and the feed shows friends' day plans and tent reservations",
    "Send us feedback straight from the app",
  ],
  "1.9.0": [
    "Open a friend's full profile: the groups you share, their favourite tent and their festival history",
    "Invite people to a group by searching for their name",
    "Portrait photos no longer get squashed into squares when you upload them",
  ],
  "1.8.2": [
    "Plan the festival days you're going, and who you're going with",
    "See which friends are going each day, and get notified when a friend picks the same day",
    "On past days, see which friends went, what they drank and their photos",
  ],
  "1.8.1": ["Countdown to Oktoberfest 2026 on the home screen"],
  "1.8.0": [
    "New achievement badge artwork, and a detail sheet that explains how to unlock each one",
    "Get notified in-app when a new version is available",
  ],
  "1.7.0": [
    "Bring a group from a past festival into the current one, members and all",
    "Everyone in the group gets an invite link, so nobody has to be re-added by hand",
  ],
  "1.6.0": [
    "Achievements rebuilt with Bronze to Platinum tiers, grouped into series, with all-new badge artwork",
    "Attendance calendar now shows only the festival days, with a day-by-day list of your tents, drinks and photos",
    "Other under-the-hood improvements for app stability",
  ],
  "1.4.1": ["One-tap prompt to install the Apple Watch companion when your watch is paired"],
  "1.4.0": [
    "Apple Watch companion app — log drinks straight from your wrist with Prost!",
    "Watch tent picker to switch tents without pulling out your phone",
    "Attendance sheet now shows the actual time of each tent visit",
    "Tent visits from the watch, web, or another device now sync to your phone automatically",
  ],
  "1.3.0": [
    "Offline-first — drinks, tents and attendance save instantly even without internet",
    "Tent selector now shows only tents for the current festival",
    "Crowd report button hidden when offline",
    "Improved FAB button layout",
    "Bug fixes and sync reliability improvements",
  ],
  "1.2.0": [
    "App update detection — get prompted when a new version is available",
    "Radler counts as 0.5 beer in leaderboard rankings",
    "Improved error tracking with Sentry",
    "Proactive token refresh for fewer session errors",
    "Dependency upgrades and stability improvements",
  ],
  "1.1.2": [
    "Fix leaderboard display issues on iOS",
    "Fix group operations and attendance deletion",
    "Play Store configuration",
  ],
  "1.1.1": [
    "Friendship system — send and accept friend requests",
    "Bug fixes and performance improvements",
  ],
  "1.0.1": [
    "New drink types — track Radler, alcohol-free beer, wine and soft drinks",
    "Post messages to your groups from the home feed",
    "Comments and reactions on gallery photos",
    "Offline-first experience — use the app without internet",
    "Unified activity feed on the home screen",
  ],
  "1.0.0": [
    "Track your daily attendance and beer consumption",
    "Create and join groups to compete with friends",
    "Global and group leaderboards",
    "Photo galleries for your festival memories",
    "Achievement system with unlockable badges",
    "Location sharing to find friends at the festival",
    "Multi-festival support",
  ],
};
