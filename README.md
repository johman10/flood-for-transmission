# Flood for Transmission

![Flood logo](flood.png)

Flood for Transmission is an alternative Web UI for [Transmission](https://transmissionbt.com/). It's a frontend web app that doesn't require any extra service running to communicate with Transmission. Even though it's a work-in-progress, it's definitely good enough to use.

Flood for Transmission is a clone of [Flood](https://github.com/Flood-UI/flood), which is originally built for rTorrent. All design and feature credit goes out to the creators of that. The code however is not a copy at all, it's been built from the ground up to make it work with Transmission.

#### Feedback

If you have a specific issue or bug, please file a [Github issue](https://github.com/johman10/flood-for-transmission/issues/new). Also feel free to bring up feature requests that way.

#### Translations

Do you want to use Flood for Transmission in your own language, or improve a translation? You can do that on [Weblate](https://hosted.weblate.org/engage/flood-for-transmission/), in your browser. People can choose a language once at least 90% of it is translated.

#### Other P2P clients

This project does not aim to support anything else than Transmission. If you're looking for other P2P client support check out [Flood by jesec](https://github.com/jesec/flood).

How this project is different from jesec's version:

1. This project does not require any running process, which makes it super lightweight.
1. It's dedicated to support Transmission as good as possible.
1. It uses the recommended way from Transmission to load the UI, by setting an environment variable.

#### Screenshots

Curious what it looks like? Do check out the [screenshots folder](screenshots#readme) but here is also a small sneak peek:

![Main](screenshots/Main.png)

# Getting started

### Pre-Requisites

1. [Transmission](https://transmissionbt.com/) 4.1.0 or newer needs to be installed and running. When on Linux the transmission-daemon is enough to get this to work.
   - As of now it's not possible to run Flood for Transmission on a separate machine, and frankly there would be little need for it since this project doesn't require its own process to be running.
1. Usage of an evergreen browser such as [Chrome](https://www.google.com/chrome/), [Firefox](https://www.mozilla.org/en-US/firefox/new/) or [Edge](https://www.microsoft.com/en-us/edge). This project does not aim to support older browsers. Safari needs to be version 17 or newer.

### Installation

1. Download the latest release with: `curl -OL https://github.com/johman10/flood-for-transmission/releases/latest/download/flood-for-transmission.zip`
1. Unpack with: `unzip flood-for-transmission.zip`. This should end up with a folder called `flood-for-transmission` in the current working directory.
1. Remove the now redundant zip file: `rm flood-for-transmission.zip`
1. Now tell Transmission to use Flood for Transmission, on Linux and Windows this can be done by using an environment variable, on Mac you will have to copy the extracted folder to the Transmission app.
   - On **Linux** you can set the environment for systemd by running: `systemctl edit transmission-daemon.service`. In the opened file ensure it contains at least:
     ```
     [Service]
     Environment=TRANSMISSION_WEB_HOME=/path/to/flood-for-transmission
     ```
     Any other configuration can be added as you wish.
   - On **Windows** (untested) you have to set an environment variable to do this, open the start menu and type "environment". Click on "Edit this system environment variables". In the newly opened window choose "new" and fill in the "Variable name" `TRANSMISSION_WEB_HOME` and the "Variable value" to `C:\path\to\flood-for-transmission`.
   - On **Mac** rename the folder at `/Applications/Transmission.app/Contents/Resources/public_html` to keep it as a backup, with `mv /Applications/Transmission.app/Contents/Resources/public_html /Applications/Transmission.app/Contents/Resources/public_html.default`. Then copy the latest release folder to `/Applications/Transmission.app/Contents/Resources/public_html` like so `cp -r ~/Downloads/flood-for-transmission /Applications/Transmission.app/Contents/Resources/public_html`. Whenever you update Transmission you will have to follow this procedure again. Note: there might be a way to do this with environment variables as well, [but as of now I don't know how to do it](https://github.com/johman10/flood-for-transmission/issues/330). If you know, please open an issue so that this can be updated.
1. Restart Transmission
1. Access transmission as you usually do. By default this would be by opening `http://localhost:9091`.

_Note:_ If you run Flood for Transmission behind SSL and in Chrome you can also run this interface like any other app by installing it as a PWA. For more instructions on that see the [Chrome docs](https://support.google.com/chrome/answer/9658361). On a computer, the installed app can also open magnet links. Chrome asks for permission the first time you click one.

### Customization

The defaults of the interface can be changed in `flood-for-transmission/config.json`, next to `index.html`. Run `cp config.json.defaults config.json` in that folder to get started. Options that you leave out keep their default.

A choice made in the interface wins over this file, for that browser only. Undo those choices with "Reset to defaults", under "User Interface" in the settings.

When you run the project from its source code, the file belongs in the `public` folder, and the example is `src/helpers/constants/defaultConfig.json`.

| Option                         | Values                                                                  | Default                    | Description                                                                                                                                        |
| ------------------------------ | ----------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LANGUAGE`                     | `"en"` (English), `"fr"` (Français), `"nl"` (Nederlands)                | `"en"`                     | The language of the interface. Text that isn't translated yet is shown in English.                                                                 |
| `DARK_MODE`                    | `"auto"`, `"enabled"`, `"disabled"`                                     | `"auto"`                   | With `"auto"` it follows your device.                                                                                                              |
| `SWITCH_COLORS`                | `true`, `false`                                                         | `false`                    | Switches the colors of download (green) and upload (blue).                                                                                         |
| `DATE_FORMAT`                  | `"auto"` or a [date format](#date-and-time-formats)                     | `"YYYY-MM-DD"`             | How dates are shown.                                                                                                                               |
| `TIME_FORMAT`                  | `"auto"`, `"24h"` (15:04), `"12h"` (03:04 p.m.)                         | `"24h"`                    | How times are shown, see [date and time formats](#date-and-time-formats).                                                                          |
| `WRAP_HEADER`                  | `true`, `false`                                                         | `false`                    | Wraps long text in the headers of the torrent list.                                                                                                |
| `COMMON_PATH`                  | List of paths, such as `["/downloads/expeliarmus", "/downloads/lumos"]` | `[]`                       | Paths to choose from when you pick a location.                                                                                                     |
| `SHOW_DISK_USAGE`              | `true`, `false`                                                         | `true`                     | Shows the disk usage of the common paths in the panel.                                                                                             |
| `SHOW_FREE_SPACE`              | `true`, `false`                                                         | `true`                     | Shows how much space is available when you choose the location of a torrent.                                                                       |
| `TRANSFER_TOTALS`              | `"all-time"`, `"current-session"`                                       | `"all-time"`               | The downloaded and uploaded amounts in the panel. The current session starts when Transmission starts. Clicking on the amounts also switches them. |
| `DELETE_LOCAL_DATA_BY_DEFAULT` | `true`, `false`                                                         | `false`                    | Checks "Delete local data" by default when you remove torrents.                                                                                    |
| `COLUMNS`                      | List of [columns](#columns)                                             | See `config.json.defaults` | The columns of the torrent list, in this order.                                                                                                    |
| `SORT_COLUMN`                  | The name of a [column](#columns)                                        | `"Progress"`               | The column that sorts the list. When it's hidden, the first visible column is used.                                                                |
| `SORT_DIRECTION`               | `"asc"`, `"desc"`                                                       | `"desc"`                   | The direction of the sorting.                                                                                                                      |

#### Date and time formats

- The possible date formats are `YYYY-MM-DD`, `YYYY/MM/DD`, `DD-MM-YYYY`, `DD/MM/YYYY`, `DD.MM.YYYY` and `MM/DD/YYYY`.
- With `"auto"`, dates and times follow the language and region of the browser, not `LANGUAGE`.
- `TIME_FORMAT` replaces `NOTATION_24H`, which still works when `TIME_FORMAT` is left out. Use `"24h"` instead of `true` and `"12h"` instead of `false`.

#### Columns

For example: `["Name", "Progress", { "label": "Ratio", "width": 60 }]`

- Only the name of a column is enough. Use an object to change its `"width"`.
- Columns that you leave out are hidden. Adding `"enabled": false` to an object does the same.
- The possible names are `Activity`, `Added`, `Base Path`, `Comment`, `Creation Date`, `Done`, `Download Speed`, `Downloaded`, `Downloading from`, `Error`, `ETA`, `File Size`, `Hash`, `Labels`, `Name`, `Percent Complete`, `Private`, `Progress`, `Queue Position`, `Ratio`, `Seeding to`, `Status`, `Total Leechers`, `Total Seeders`, `Trackers`, `Upload Speed` and `Uploaded`.

### Updating

To update follow the following steps (feel free to write a cron job script for this):

1. If you have a `config.json`, keep a copy of it: `cp flood-for-transmission/config.json .`
1. Remove the last version: `rm -r flood-for-transmission`
1. Download the latest release with: `curl -OL https://github.com/johman10/flood-for-transmission/releases/latest/download/flood-for-transmission.zip`
1. Unpack with: `unzip flood-for-transmission.zip`. This should end up with a folder called `flood-for-transmission` in the current working directory.
1. Remove the now redundant zip file: `rm flood-for-transmission.zip`
1. Put your `config.json` back, if you have one: `mv config.json flood-for-transmission/`
1. Restart Transmission.

### Local Development

1. Run `npm install`.
1. Copy `.env.template` to `.env.development.local` and edit the values to represent your Transmission configuration.
1. Run `npm start`.
1. Access the UI in your browser. Defaults to `localhost:8080`.

Don't put these settings in a file named `.env`. That's also used by `npm run build`, so your password would end up in the built files.

`npm run build` puts the finished app in the `dist` folder.

Before you open a pull request, format your code with `npm run prettier`, and check your changes with `npm run typecheck`, `npm run lint` and `npm test`.

Do you want to add an option? See [Adding an option](docs/adding-an-option.md). Or a language? See [Adding a language](docs/adding-a-language.md).

#### Pull request titles

The title and description of a pull request become one commit. The version number and the release notes are based on that commit, so the title has to follow [Conventional Commits](https://www.conventionalcommits.org). For example: `fix: keep the list when a tracker URL is broken`.

| Title starts with                                                             | Use it for                | Heading in the release notes |
| ----------------------------------------------------------------------------- | ------------------------- | ---------------------------- |
| `feat:`                                                                       | Something new             | New                          |
| `fix:`                                                                        | A bug that is solved      | Fixed                        |
| `perf:`                                                                       | Something that got faster | Faster                       |
| `chore(deps):`                                                                | Updated dependencies      | Dependencies                 |
| `build:`, `chore:`, `ci:`, `docs:`, `refactor:`, `revert:`, `style:`, `test:` | Everything else           | Other changes                |

Does someone who installs or packages the app have to do something after updating, or do they lose something they had? Then it's a [breaking change](GLOSSARY.md). Add a `!` before the colon, for example `feat!: require Transmission 4.1.0`. If the title doesn't say what people have to do, add a separate paragraph to the description that starts with `BREAKING CHANGE: `. It ends up in the release notes.

You can name the commits in your branch however you like.

If you're running Transmission on a different machine behind Nginx or similar you may have to allow for CORS request. You can do this by adding the code below to your Transmission location block.

```
if ($request_method = 'OPTIONS') {
    add_header 'Access-Control-Allow-Origin' 'http://localhost:8080';
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
    #
    # Custom headers and headers various browsers *should* be OK with but aren't
    #
    add_header 'Access-Control-Allow-Headers' 'Authorization,X-Transmission-Session-Id,DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range';
    #
    # Tell client that this pre-flight info is valid for 20 days
    #
    add_header 'Access-Control-Max-Age' 1728000;
    add_header 'Content-Type' 'text/plain; charset=utf-8';
    add_header 'Content-Length' 0;
    return 204;
}
if ($request_method = 'POST') {
    add_header 'Access-Control-Allow-Origin' 'http://localhost:8080' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
    add_header 'Access-Control-Allow-Headers' 'Authorization,X-Transmission-Session-Id,DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range';
    add_header 'Access-Control-Expose-Headers' 'Content-Length,Content-Range,X-Transmission-Session-Id' always;
}
```
