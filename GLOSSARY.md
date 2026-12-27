# Flood for Transmission

A web interface for Transmission. These are the terms the project uses with one specific meaning.

## Language

**Breaking change**:
A change after which someone who installs a new version, or packages it for others, has to do something, or loses something they had. Examples are a newer minimum version of Transmission, a browser that is no longer supported, an option in `config.json` that is removed or works differently, and a built app that ends up in another folder. A change that nobody outside this project notices is never breaking, however large it is.
_Avoid_: Major update, big change

**Option**:
A preference for this interface, such as dark mode, that can be set in `config.json` and in the UI. Settings of Transmission itself are not options.

**Default**:
The value of an option in `config.json`, or in the built-in default config when `config.json` is missing or doesn't set it. A choice made in the UI wins over it, for that browser only.

**Current session**:
The time since Transmission last started, so its totals go back to zero after a restart. It's not the time this interface has been open.
_Avoid_: Session

**Supported language**:
A language that people can choose in this interface. A language that is still being translated isn't supported yet. A supported language can miss some translations, which are then shown in English.
_Avoid_: Available language

**Translation**:
A text of this interface in one language, such as a label, a hint or a full sentence. The English original is a translation too. Text that comes from Transmission, and names such as "Flood for Transmission", are not translations.
_Avoid_: Message, string
