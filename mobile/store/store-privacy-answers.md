# Store Privacy Answers (Draft)

This is the draft for filling out App Store Connect “App Privacy” and Google Play “Data safety”.
Review for accuracy before submitting.

## Summary

- Data collection: **None**
- Data sharing: **None**
- Tracking: **No**
- Accounts/login: **No**
- Photos leave device: **Only if user explicitly uses Share/export**

## App Store Connect (App Privacy)

- Does this app collect data? **No**

If Apple requires you to list “Data Not Collected”, select that.

## Google Play Console (Data safety)

- Does the app collect or share user data? **No**
- Is data encrypted in transit? **Not applicable**
- Does the user have a way to request deletion of data? **Not applicable** (no server-side data)

## Permissions (informational)

- Photos/Media library: used to display and manage items on-device.
- Android media location (`ACCESS_MEDIA_LOCATION`): lets the app read a photo's own file details (size, and
  the place shown under Info). Read on the device, never sent.
- Not requested: audio, camera, microphone, contacts, device location, drawing over other apps.

## Google Play: photo and video permissions declaration

Play asks why the app needs `READ_MEDIA_IMAGES` and `READ_MEDIA_VIDEO` instead of the system photo picker:

> Tidy Roll is a photo library cleaner. Its core feature is going through the whole library, by month, album or
> date, and deleting the items the user picks after they confirm. The system photo picker only returns items the
> user already selected one by one, so it can't list the library, count a month or delete anything.

