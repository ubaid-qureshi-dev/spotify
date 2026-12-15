# Spotify Style Music Player — Project Report

## Project ka ta'aruf

Yeh browser mein chalne wala Spotify-inspired music player hai. Is mein playlists, song cards aur neeche fixed player bar diya gaya hai. Yeh Spotify account ya Spotify ki poori music catalog se connect nahi hota; apne project ke audio files aur user ke diye hue direct audio links chalata hai.

## Features

### Interface

- Dark Spotify-inspired layout, responsive desktop aur mobile view.
- Header mein logo, Home, library search, Premium/Install ke visual buttons aur profile badge.
- Sidebar mein **Happy Hits**, **Daily Mix**, aur **All songs** playlists.
- Har available song ke liye alag clickable card; card select karne par gaana player mein chalta hai.
- Card artwork aur play icon, hover/focus states ke saath.
- Neeche fixed player bar mein current song ka title, Previous, Play/Pause, Next, seek bar, time display aur volume controls.

### Music library

- songs/cs/ aur songs/ncs/ se audio file names directory listing ke zariye load hote hain.
- **All songs** subfolders ko scan karke supported audio files ikatthi karta hai.
- MP3, M4A, OGG/OGA, WAV, FLAC, AAC, OPUS aur WEBA extensions scan kiye jaate hain; actual playback browser ke codec support par depend karta hai.
- File names decode aur format kiye jaate hain, jaise %20 aur %29 ko readable characters mein badalna.
- Search current playlist ke song titles ko filter karta hai.
- Plus button se device se audio files select karke temporary cards ban sakte hain.
- Plus button se title aur direct audio URL de kar external stream card bhi add kiya ja sakta hai.
- **Shuffle play** playlist se ek random song shuru karta hai.

### Playback

- Play/Pause, Previous, Next aur song khatam hone par agla track.
- Seek bar se gaane mein aage/peeche jana.
- Current time aur total duration.
- Volume slider aur mute button.
- Keyboard par Space se Play/Pause, jab focus input ya button par na ho.
- Title filename se banaya jata hai; artist information har local file ke liye available nahi hoti.

## Maujooda audio files

Project mein 9 audio files hain:

- songs/cs/ — 2 files
- songs/ncs/ — 7 files

## Folder structure

    Spotify/
    ├── assets/
    │   └── svg/       # Logo aur interface icons
    ├── songs/
    │   ├── cs/        # Playlist audio
    │   └── ncs/       # Playlist audio
    ├── index.html     # Page structure
    ├── style.css      # Layout, colors aur responsive styles
    ├── script.js      # Playlist scanning aur playback logic
    ├── utility.css    # Purani helper stylesheet; index.html mein load nahi hoti
    └── REPORT.md      # Yeh report

## Project chalane ka tareeqa

Project folder mein terminal khol kar local server start karo:

    python -m http.server 8000

Phir browser mein http://localhost:8000 kholo. Folder listing browser ko gaane dhoondhne mein madad deti hai; is liye index.html ko seedha double-click karke chalane par playlists load nahi hongi.

## Zaroori hudood

- External URL direct audio stream/file hona chahiye. Spotify, YouTube ya kisi music page ka aam webpage URL audio player mein direct nahi chalega.
- Streaming source ko browser playback allow karna hota hai; band, expired ya unsupported links play nahi honge.
- Device se select ki gayi files browser session ke liye temporary hoti hain; app unhein project folder mein upload/save nahi karta.
- Like, playlist selection aur externally added tracks browser band karne ke baad permanently save nahi hote.
- Premium, Install App, Artists, Music aur Podcasts ke kuch buttons/filters abhi sirf interface elements hain; unka alag functional backend nahi hai.
- Local song discovery server ki directory listing par depend karti hai. Hosting server agar directory listing band kare to library ko index/API file se load karna padega.
