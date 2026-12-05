# One-Page Market Brief with Proof: Portfolio Write-up

**Video walkthrough (about 30 seconds, stops before the AI step):** https://drive.google.com/file/d/1XiPF0aPBlfDY31NZlIKCttaaA0i9FEgd/view?usp=sharing
**Code:** https://github.com/kotebhakti30/market-brief-proof

## 1. Project in plain English
An AI can write a market brief quickly, but it can also get numbers wrong. This app turns public articles that you paste in into a one-page brief, and then checks every number against the original text with ordinary code, not another AI opinion. Anything it can't confirm is marked for a person to review.

## 2. Short write-up
**Problem.** AI-written briefs can contain figures that aren't in the source.

**Approach.**
1. Extract: the AI pulls each number with a word-for-word quote from the source.
2. Draft: the AI writes the brief using only those facts and tags each one [F1], [F2] and so on.
3. Verify: plain Python code checks that each quote exists in the source and that each number in the brief matches its quote.
4. Human review: the reviewer marks each flagged figure as corrected, removed or kept, and exports a CSV.

**What failed or surprised me.** *To be written after I run it on real sources.*

**How I measured success.** Run it on 3 to 5 real public sources and count the figures checked, verified, corrected and removed.

## 3. Evidence of checking
**Status: not run yet.** The app needs a Groq API key, so there are no results. I will fill in real counts rather than estimates.

| Source (public) | Figures checked | Verified | Corrected | Removed |
|---|---|---|---|---|
| 1 | __ | __ | __ | __ |
| 2 | __ | __ | __ | __ |
| 3 | __ | __ | __ | __ |

**Test list (to add):** for each source, the figures the AI extracted next to the true figure in the source, where the check flagged a problem, and what I changed.

## 4. Responsible use
- **Personal data:** none. Only public articles and reports are pasted in.
- **Sources cited:** every figure links to a word-for-word quote and the source URL.
- **Human approval:** flagged figures go to a person, who marks each as corrected, removed or kept before the brief is published.

## 5. Clear communication
The video shows the paste-sources screen and a card explaining the four steps.

## 6. Next steps
- Run it on 3 to 5 real sources and fill in section 3.
- Add the "what failed" notes.
- Add the live link to the repo README.
