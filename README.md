# Dhaval Patel | Portfolio

**Live portfolio:** https://dhaval-robofolio.vercel.app/

Use Node.js 22.13 or newer in the 22 series. Open this folder in a terminal.

    npm ci
    npm run dev

Open the printed local URL. Use npm test for the Node tests, npm run build for production and npm run preview for the static build. Plain Vite uses Servo profile lookup. No database, account or API key is needed for that mode.

## Vercel

Use the folder containing package.json as the root. Select Vite, npm ci, npm run build and dist. Include api/chat.js with the source to enable the function. Avoid rewriting /api/chat to the homepage.

For optional Gemini answers, add GEMINI_API_KEY in server environment settings, then redeploy to preview. Never prefix this key with VITE_. GEMINI_MODEL optionally overrides gemini-3.1-flash-lite. GET /api/chat reports key presence only. Confirm actual access by asking a question on the preview and checking for AI · Gemini. The function sends the question and public profile facts to Google. It sends no prior chat history. Do not enter private data. Configure provider budgets and rate limits for the public function before activation. The default experience uses local lookup when the function is missing or fails.

## Editing

Edit jobs, skills, lookup responses and simulated cases in src/data.js. Update the introduction, education and contact links in index.html. Keep the PDF filename in public unchanged. The arm is an illustrative Three.js model in src/arm.js. Its fallback is public/arm.webp. Sound defaults to on and starts with a browser permitted interaction. Test reduced motion, mute, gripper, a narrow phone, all lab cases and the resume link after changes. The arm and simulated readings are site demonstrations. They do not represent client data or employment projects.

## Animation and sound

Use the header speaker to mute or unmute the page. The other header control pauses site motion. The arm also has a separate local pause button. Use the arrow keys on the focused arm to rotate it or Enter to move the gripper. The shoulder trace uses the same simulated angle as the arm.

Open a skill for its signal diagram. Each experience shows a different machine. Sound loops play quietly while the selected role is in view. Check that they stop on collapse, mute, a hidden tab or open chat. The experience graphics are illustrations of equipment types, with no client drawings or telemetry.

The role order connects jobs in src/data.js to sceneIds in src/main.js and the illustrations in src/roleArt.js. Keep those lists in sync when adding a role. src/sound.js defines the effect layers and their timing. src/panels.js draws the skill graphics and the Machine Lab strip. The strip runs at three times simulated speed. src/panels.css and src/roleArt.css control transitions and the reduced motion view.

## Robot challenge

Select Learn robotics or open #robot-game. Lower, grip, lift, travel, lower and release. The interlock prevents travel while the gripper is down. Play in reverse swaps the two stations. The game uses fixed length arm segments and computes the elbow at every step in src/game.js. These are simplified game rules, not machine operating instructions.

## Servo and voice typing

Servo accepts typed questions and optional English speech input through the browser. Dictation appends to the draft. Review it before sending. Mic permission, HTTPS or localhost and a compatible speech service are required for voice typing. The browser may process speech remotely. Only submitted text goes to the optional chat endpoint. The local matcher needs no provider account. If voice input is unavailable use keyboard dictation or type. The tests simulate microphone events and model responses.

## Other interactions

src/fasteners.js draws click feedback. src/sorter.js uses a single clock for the conveyor, carriage, gripper and envelope. The mail robot is decorative. Selecting the email link opens a draft in the visitor's email app. Public contact details appear in index.html and src/data.js; update them together. The separate résumé PDF may contain additional contact details.

The four experience tracks are synthesized locally on first use in src/sound.js. A looping audio buffer drives the drawing timeline in src/main.js, so each machine maintains its own speed. Opening chat, hiding the tab, scrolling away, muting or closing a role stops its loop. Test all four roles with sound enabled after changes.
