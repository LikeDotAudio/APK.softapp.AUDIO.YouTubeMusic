# Manual — YouTube Music and Video Controller

This manual uses ASD-STE100 Simplified Technical English.

## Purpose
You play YouTube videos in one page, with play, seek and volume controls.

![Player page with no network to YouTube](../%F0%9F%93%B8Shots/player.png)

*The page with YouTube blocked. The video area is empty.*

![Problem card when YouTube does not load](../%F0%9F%93%B8Shots/offline-card.png)

*The card that shows after 15 seconds if the YouTube script does not load.*

## Before you start
* The computer needs access to `youtube.com`.
* Use a current browser. Allow the YouTube script if a blocker stops it.

## Start
1. Open the Launch Pad.
2. Select **YouTube Music & Video Controller**.
3. Wait for the text "IFrame API ready" at the top right.

## Screen
The left column has two entries: **Example videos** and **Any video by URL or ID**. The middle has a search box and the **Play selected** button. The right column shows the video and the player data. The bottom bar has previous, play, next, seek and volume.

**CAUTION:** The example video list does not show on this page at present. Use the previous and next buttons, or load a URL.

## Operation
1. Select **Load Custom Video / URL**.
2. Paste a YouTube link, or the 11 character video ID.
3. Select **OK** in the box.
4. Select **Play / Pause** to start.
5. Select a point on the progress bar to seek.
6. Move the volume slider from 0 to 100.
7. Select the previous or next button to step through the five example videos.

## Troubleshooting
| Problem | Cause | Action |
|---|---|---|
| Card about reaching the server | `youtube.com` did not answer | Check the network, then select Retry. |
| "not a YouTube video URL or ID" | The text is not a link or ID | Paste a `watch?v=` or `youtu.be` link. |
| Error 100 | The video was removed or made private | Load another video. |
| Error 101 or 150 | The owner does not allow embedding | Watch it on `youtube.com`. |
| Error 5 | The browser cannot play it | Try another browser. |
| Video list is empty | A page style hides the table | Use the transport buttons or a URL. |

## Limits
* The page cannot measure the audio. The sound stays in the YouTube frame.
* The example videos are not calibration material.
* The page publishes nothing on the bus.
