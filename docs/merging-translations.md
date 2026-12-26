# Merging translations

People translate the interface on [Weblate](https://hosted.weblate.org/engage/flood-for-transmission/). It reads the files in `src/locales` from `master`, and opens a pull request with new translations. The English text can't be changed there, that's done in `en.json`.

## Steps

Pull requests are squashed, so Weblate doesn't recognize its own commits afterwards. These steps prevent conflicts:

1. On Weblate, open **Repository maintenance**, lock the component, and then commit and push its changes. This updates the pull request.
2. Check the pull request. Everyone with an account can translate, so look for spam and odd links. `npm test` checks the keys, placeholders and plurals.
3. Squash the pull request.
4. Check on Weblate that it has the new commit of `master`. If not, choose **Update**.
5. Unlock the component.

Does Weblate report a conflict? Choose **Reset and reapply translations**, which keeps the translations that aren't in `master` yet. Never choose **Discard local changes**, because that removes them.

A new language isn't in the app yet after this, see [Adding a language](adding-a-language.md).

## Settings on Weblate

These differ from the defaults for a reason:

| Setting                    | Value                                         | Why                                                     |
| -------------------------- | --------------------------------------------- | ------------------------------------------------------- |
| File format                | i18next JSON file v4                          | The plurals have the suffixes of v4                     |
| JSON indentation           | 2                                             | Prettier refuses the default of 4                       |
| Edit base file             | Off                                           | English is only changed in the repository               |
| Language code style        | BCP style using hyphen as a separator         | Browsers know `pt-BR`, but not `pt_BR`                  |
| Merge style                | Merge                                         | "Rebase" gives a conflict after every squash            |
| Push on update             | Off                                           | Otherwise it pushes when only `master` changed          |
| Translation quality filter | Skip translations marked as needing editing   | People see English until a translation is finished      |
| Enforced checks            | i18next interpolation, XML markup, XML syntax | A wrong placeholder or tag is marked as needing editing |
| Merge request message      | Starts with `fix: update the translations`    | The first line is the title of the pull request         |
