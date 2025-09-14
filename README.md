# Installation and Setup (Recommend Firefox)
1. Open Firefox and navigate to "about:debugging#/runtime/this-firefox"
    - Alternatively, "about:debugging", click "This Firefox" on the top-left
2. Select "Load Temporary Add-ons"
![Step 2](setup-step-2.png)
3. Navigate to the unzipped extension folder provided, and select the manifest.json file
4. Your screen should look like the one below with the extension successfully loaded
![Step 4 Success](setup-step-4.png)
5. Clicking "Inspect" will open the Extension Debugger
    - Some minor adjustments that will make review potentially more pleasant but none are required:
        - ![Step 5 Settings](setup-step-5.png)
        - Disabling "Always on top" for the debugger window might be preferred
        - Disabling Popup Auto-Hide can ease review of the Popup UI itself (But affects all Firefox popups, Esc to close)
6. The new Extension should automatically appear on the toolbar. Clicking opens the popup menu with controls.
![Step 6](setup-step-6.png)
7. It's ready for review!

# Extension Structure Diagram
![Extension Structure Overview](adinjector_structure_visual.png)

# Feature Outline
- Includes simple UI for loading the API provided ads
- Displays progress throughout the injection process with messages on currently executing step
    - Visual loading indicator
- Allows for quick reset of page state via removal of injected ads
- Error messages in UI for clarity
- Humorous icon

# Validated Resolutions (Source: https://gs.statcounter.com/screen-resolution-stats)
- 2x Desktop
    - [x] 1920x1080
    - [x] 800x600
- 3x Mobile
    - 360x800
        - [x] Landscape 
        - [x] Portrait
    - 390x844
        - [x] Landscape
        - [x] Portrait
    - 320x480
        - [x] Landscape
        - [x] Portrait
- 2x Tablet
    - 768x1024
        - [x] Landscape
        - [x] Portrait
    - 810x1080
        - [x] Landscape
        - [x] Portrait

# Troubleshooting
- Ensure no additional extensions are installed/enabled as they may interfere or disable functionality for security
- Ensure that the open tab has recently been clicked/focused so it is registered as the "Active" tab

# Bookmarklet vs Extension
- Prior experience with extensions
- Both viable potential solutions

# Assumptions:
- Due to the requirement that Sticky Ads be centered and the example API provides only 1, a maximum of 1 per page is assumed
    - If multiple are possible, we could have handled this by cycling through them for a set amount of time each

# Attribution:
- Icons sourced from <a href="https://www.flaticon.com/free-icon/syringe_770993?term=syringe">Medical icons created by Those Icons - Flaticon</a>
