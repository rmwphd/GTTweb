/* English: the master list of every text in GTT Web.
 *
 * To translate, copy this file and change the text on the right of each line.
 * See docs/translating.md. In short:
 *   - Keep the key on the left, and anything in {curly brackets}.
 *   - Keep tags such as <code>.
 *   - F, B, S, Z and Tw are GTT's own notation and stay as they are.
 */
GTT.languages.en = {
  'language.name': 'English',

  /* ---------- top of the page ---------- */

  'header.new': 'New pattern',
  'header.open': 'Open pattern',
  'header.save': 'Save .gtt',
  'header.saveImage': 'Save image',
  'header.print': 'Print',
  'header.undo': 'Undo',
  'header.undo.hint': 'Undo (Ctrl+Z)',
  'header.redo': 'Redo',
  'header.redo.hint': 'Redo (Ctrl+Shift+Z)',
  'header.language': 'Language',
  'header.openPatterns': 'Open patterns',
  'header.closePattern': 'Close',

  /* ---------- welcome page ---------- */

  'welcome.title': 'Your GTT patterns, woven again.',
  'welcome.intro': "Open any <code>.gtt</code> file from Guntram's Tabletweaving Thingy, or a <code>.twt</code> file downloaded from Twisted Threads, to see the band, the threading and the turning sequence. Nothing is uploaded; files stay on this device.",
  'welcome.open': 'Open a pattern',
  'welcome.sample': 'Try a sample',
  'welcome.drop': 'You can also drop files anywhere on this page.',
  'welcome.dropHere': 'Drop .gtt or .twt files to open them',

  /* ---------- pattern types ---------- */

  'kind.threaded': 'Threaded-in',
  'kind.doubleface': 'Double-face',
  'kind.twill': '3/1 broken twill',
  'kind.twist': 'Twist-patterned',
  'kind.brocade': 'Brocade',
  'kind.font': 'Font',
  'kind.letteredband': 'Lettered band',

  /* ---------- toolbar above the band ---------- */

  'toolbar.label': 'Display',
  'toolbar.image': 'Image',
  'toolbar.woven': 'Woven',
  'toolbar.blocks': 'Blocks',
  'toolbar.design': 'Design',
  'toolbar.design.hint': "The design as drawn in GTT's pattern editor",
  'toolbar.face': 'Face',
  'toolbar.front': 'Front',
  'toolbar.back': 'Back',
  'toolbar.orientation': 'Orientation',
  'toolbar.vertical': 'Vertical',
  'toolbar.horizontal': 'Horizontal',
  'toolbar.zoom': 'Zoom',
  'toolbar.zoomOut': 'Zoom out',
  'toolbar.zoomIn': 'Zoom in',
  'toolbar.band': 'Woven band',

  /* ---------- Show menu ---------- */

  'show.title': 'Show',
  'show.colours': 'Thread colours',
  'show.outlines': 'Outlines',
  'show.numbers': 'Pick and card numbers',
  'show.boxes': 'Turning boxes beside the band',
  'show.twillBoxes': 'In twill, the boxes count',
  'show.twillBoxes.rhythm': 'cards against the twill rhythm',
  'show.twillBoxes.directions': 'forwards and backwards',
  'show.threading': 'Threading under the band',
  // These three make one line: Guide lines every [4] cards, [4] picks
  'show.guides.every': 'Guide lines every',
  'show.guides.cards': 'cards,',
  'show.guides.picks': 'picks',
  'show.directionChanges': 'Direction changes',
  'show.twists': 'Card twists',
  'show.idle': 'Idling cards',
  'show.uppermostHole': 'Uppermost hole',
  'show.turning': 'Turning direction as',
  'show.turning.letters': 'F and B',
  'show.turning.lines': 'diagonal lines',
  'show.turning.blocks': 'black and white blocks',
  'show.twining': 'Twining direction (blocks)',

  'profiles.intro': "Display profiles keep a set of these choices, like GTT's.",
  'profiles.none': 'No profiles yet',
  'profiles.use': 'Use',
  'profiles.delete': 'Delete',
  'profiles.name': 'Profile name',
  'profiles.save': 'Save current',
  'profiles.needsName': 'Give the profile a name first.',
  'profiles.saved': 'Saved the display profile "{name}".',
  'profiles.cannotSave': 'Profiles cannot be saved in this browser.',

  /* ---------- Weaving menu ---------- */

  'weaving.title': 'Weaving',
  'weaving.twill': 'Change colours in the twill by',
  'weaving.twill.turn': 'Changing the turning sequence',
  'weaving.twist': 'Change twining direction by',
  'weaving.twist.turn': 'Changing the turning direction',
  'weaving.twistCards': 'Twisting cards',
  'weaving.note': "These match the choices in GTT's settings. The first is GTT's default.",

  /* ---------- Proportions menu ---------- */

  'proportions.title': 'Proportions',
  'proportions.intro': "How each thread is drawn. GTT's defaults are 3, 5 and 0.",
  'proportions.width': 'Width',
  'proportions.endHeight': 'End height',
  'proportions.centreHeight': 'Centre height',
  'proportions.reset': 'Use GTT defaults',

  /* ---------- messages about files ---------- */

  'app.confirmClose': '"{name}" has changes that are not saved. Close it anyway?',
  'app.saved': 'Saved {file} in GTT 1.17 format.',
  'app.cannotOpen': 'Could not open {file}. {reason}',
  'app.cannotRead': 'Could not read {file}. {reason}',
  'app.theFile': 'the file',
  'app.noTurningSequence': 'The turning sequence for this pattern could not be worked out. {reason}',
  'app.noDesign': 'This pattern has no design to show yet.',

  'file.badXml': 'This file is not valid XML: {reason}',
  'file.notGtt': 'This is not a GTT pattern file (no <TWData> element).',
  'file.noPattern': 'This GTT file has no <Pattern> section.',
  'file.unknownType': 'Unknown GTT pattern type "{type}".',
  'file.otherSource': 'The file says it came from "{source}", not GTT. It may not load correctly.',
  'file.badGroundWeave': 'The ground weave could not be read: {reason}',
  'file.untitled': 'Untitled pattern',

  /* ---------- side panel: tabs ---------- */

  'tab.turning': 'Turning',
  'tab.threading': 'Threading',
  'tab.pick': 'Pick',
  'tab.details': 'Details',
  'tab.edit': 'Edit',

  /* ---------- side panel: Turning ---------- */

  'turning.title': 'Turning sequence',
  'turning.none': 'No turning sequence is available for this pattern.',
  'turning.noPicks': 'This pattern has no picks yet.',
  'turning.workedOut': 'Worked out from the design, the same way GTT does it.',
  // What the coloured boxes beside the band mean
  'turning.box.forwards': 'turn forwards',
  'turning.box.backwards': 'turn backwards',
  'turning.box.idle': 'idle',
  'turning.box.double': 'double turn.',
  'turning.box.explained': 'Beside the band, each pick reads from card 1: the numbers count neighbouring cards that turn together.',
  'turning.box.withRhythm': 'keep the twill rhythm',
  'turning.box.againstRhythm': 'turn against it.',
  'turning.box.rhythmExplained': 'Beside the band, each pick reads from card 1: the numbers count neighbouring cards. In a blank area every card keeps its rhythm (two forwards, two backwards, one pick behind the card to its left), so only the cards making the figure are counted. The table below gives the actual directions.',
  'turning.pick': 'Pick',
  'turning.forwards': 'Forwards',
  'turning.backwards': 'Backwards',
  'turning.idle': 'Idle',
  'turning.twist': 'Twist',
  'turning.packs': 'Packs',
  'turning.all': 'all',
  'turning.pack.twist': 'twist',
  'turning.pack.idle': 'idle',

  /* ---------- side panel: Threading ---------- */

  'threading.noCards': 'This pattern has no cards.',
  'threading.twistPatterned': 'Twist-patterned bands use one colour per card. Threading for each card:',
  'threading.explained': 'Each column is a card, numbered from the left. Rows are holes A to {lastHole}.',
  'threading.hole': 'Card hole {hole}: colour {number} {colour}',
  'threading.selvedges': 'Selvedges: {left} cards on the left, {right} on the right.',
  'threading.colours': 'Colours',
  'threading.noColours': 'No thread colours are set.',
  'threading.threads': { one: '({n} thread)', other: '({n} threads)' },

  /* ---------- side panel: Pick ---------- */

  'pick.none': 'Pick-by-pick details are not available for this pattern.',
  'pick.previous': 'Previous',
  'pick.previous.label': 'Previous pick',
  'pick.next': 'Next',
  'pick.next.label': 'Next pick',
  'pick.pick': 'Pick',
  'pick.of': 'of {count}',
  // {cards} in the next five is one of the three after them
  'pick.twist': 'First twist {cards}.',
  'pick.forwards': 'Turn forwards: {cards}.',
  'pick.backwards': 'Turn backwards: {cards}.',
  'pick.idle': 'Leave idle: {cards}.',
  'pick.double': '{cards} turn twice (a half turn).',
  'pick.allCards': 'all cards',
  'pick.cards': { one: 'card {list}', other: 'cards {list}' },
  'pick.topThread': 'Top thread on each card after this pick',
  'pick.cardIdle': 'idle',
  'pick.explained': 'Letters show the uppermost hole, as in GTT. Cards with a dark edge turn backwards.',

  /* ---------- side panel: Details ---------- */

  'details.type': 'Type',
  'details.file': 'File',
  'details.savedBy': 'Saved by',
  'details.cards': 'Cards',
  'details.cards.value': '{cards} ({holes} holes)',
  'details.picks': 'Picks',
  'details.packs': 'Packs',
  'details.letters': 'Letters',
  'details.height': 'Height',
  'details.height.value': '{cards} cards',
  'details.text': 'Text',
  'details.font': 'Font',
  'details.size': 'Size',
  'details.size.rows': '{cards} cards by {rows} rows',
  'details.size.picks': '{cards} cards by {picks} picks',
  'details.colours': 'Colours',
  'details.background': 'Background',
  'details.background.value': '{direction}-twill',
  'details.notes': 'Notes',
  'details.noNotes': 'No notes.',
  'details.palette': 'Palette',
  'details.palette.named': 'Palette: {name}',
  'details.warnings': 'Warnings',

  /* ---------- New pattern window ---------- */

  'new.title': 'New pattern',
  'new.type': 'Type',
  'new.doubleface2': 'Double-face, 2 colours',
  'new.doubleface4': 'Double-face, multiple colours',
  'new.font': 'Font (for lettered bands)',
  'new.holes': 'Holes per card',
  'new.cards': 'Cards',
  'new.rows': 'Rows',
  'new.picks': 'Picks',
  'new.letterHeight': 'Letter height (cards)',
  'new.letterWidth': 'Default letter width',
  'new.name': 'Name',
  'new.name.default': 'New pattern',
  'new.name.defaultFont': 'New font',
  'new.cancel': 'Cancel',
  'new.create': 'Create',

  /* ---------- Edit tab: every pattern ---------- */

  'edit.pattern': 'Pattern',
  'edit.name': 'Name',
  'edit.notes': 'Notes',

  'join.title': 'Join with another open pattern',
  'join.none': 'Open another pattern of the same type to join it to this one.',
  'join.side': 'Side by side',
  'join.end': 'End to end',
  'join.result': 'The result opens as a new pattern.',
  'join.differentType': 'Both patterns must be the same type.',
  'join.notFonts': 'Fonts and lettered bands cannot be joined.',
  'join.differentTwill': 'Twill patterns with different background twill cannot be joined.',
  'join.differentCards': 'Joining end to end needs the same number of cards.',
  'join.differentWidth': 'Joining end to end needs the same width.',

  /* ---------- Edit tab: colours ---------- */

  'colours.title': 'Colours',
  'colours.warp': 'Warp colours',
  'colours.explained': 'Click a colour to paint with it. Right-click (or Shift-click) chooses the second colour.',
  'colours.number': 'Colour {number}',
  'colours.first': 'First',
  'colours.second': 'Second',
  'colours.swap': 'Swap',
  'colours.change': 'Change first colour',
  'colours.swapInPattern': 'Swap them in the pattern',
  'colours.secondToFirst': 'Replace second with first',
  'colours.firstToSecond': 'Replace first with second',
  'colours.reset': 'GTT default palette',
  'colours.pattern': 'Pattern colour = first colour',
  'colours.background': 'Background = first colour',

  /* ---------- Edit tab: drawing tools ---------- */

  'tools.band': 'Tools on the band',
  'tools.title': 'Tools',
  'tools.select': 'Select pick',
  'tools.select.explained': 'Click the band to choose a pick.',
  'tools.colour': 'Thread colour',
  'tools.colour.hint': 'Click a thread to set its colour (right-click for the second colour)',
  'tools.colour.explained': 'Click a thread on the band to give it the first colour; right-click gives the second.',
  'tools.direction': 'Direction',
  'tools.direction.hint': 'Click a cell to swap that card between forwards and backwards at that pick',
  'tools.direction.explained': 'Click a cell to swap that card between forwards and backwards at that pick.',
  'tools.twist': 'Twist',
  'tools.twist.hint': 'Click a cell to add or remove a twist before that pick',
  'tools.twist.explained': 'Click a cell to add or remove a twist before that pick.',
  'tools.draw': 'Draw',
  'tools.draw.hint': 'Click or drag on the design to draw; right-click or Shift to erase',
  'tools.floats': 'Long floats',
  'tools.floats.hint': 'Mark the blocks that get a long float',
  'tools.explained': 'Drawing works on the Design view, which opens when you pick a drawing tool. Drag to paint; right-click or hold Shift to erase.',

  /* ---------- Edit tab: cards ---------- */

  'cards.title': 'Cards',
  'cards.count': 'Cards',
  'cards.selected': '{count} selected',
  'cards.selectHint': 'Click card numbers to select cards',
  'cards.threading': 'Threading:',
  'cards.allS': 'All S',
  'cards.allZ': 'All Z',
  'cards.swapThreading': 'Swap',
  'cards.halfAndHalf': 'S then Z',
  'cards.setHole': 'Set hole to first colour:',
  'cards.hole': 'Card {card}, hole {hole}',
  'cards.swapSZ': 'Swap S and Z',
  'cards.next': 'Next',
  'cards.next.hint': 'Turning for the next pick',
  'cards.next.change': 'Click to change',
  'cards.twist.hint': 'Twist before the next pick',
  'cards.moveLeft': 'Move left',
  'cards.moveRight': 'Move right',
  'cards.insert': 'Insert card',
  'cards.delete': 'Delete selected',
  'cards.clearSelection': 'Clear selection',
  'cards.selectFirst': 'Select cards first by clicking their numbers.',
  'cards.needsOne': 'A pattern needs at least one card.',

  /* ---------- Edit tab: picks and packs ---------- */

  'picks.title': 'Weaving',
  'picks.turnCards': 'Turn cards',
  'picks.turnPacks': 'Turn packs',
  'picks.pack': 'Pack',
  'picks.turn': 'Turn',
  'picks.twist': 'Twist',
  'picks.forwards': 'Forwards',
  'picks.backwards': 'Backwards',
  'picks.idle': 'Idle',
  'picks.explained': 'Set each card in the Next row of the card chart (F, B or - for idle; Tw for a twist), then add the pick.',
  'picks.allF': 'All F',
  'picks.allB': 'All B',
  'picks.swapFB': 'Swap F and B',
  'picks.add': 'Add pick',
  'picks.addReversed': 'Add reversed pick',
  'picks.removeLast': 'Remove last pick',
  'picks.clear': 'Clear all picks',
  'picks.confirmClear': 'Delete all picks of this pattern?',
  'picks.selected': 'Selected picks: {picks}. Select picks in the Turning tab (Ctrl- or Shift-click for several, in the order to repeat them).',
  'picks.selected.none': 'none',
  'picks.repeat': 'Repeat selected',
  'picks.delete': 'Delete selected',
  'picks.breakPacks': 'Break up packs into cards',

  'packs.title': 'Packs',
  'packs.explained': 'Packs let you turn groups of cards together.',
  'packs.add': 'Add pack',
  'packs.addSelected': 'Add pack from selected cards',
  'packs.delete': 'Delete pack',
  'packs.name.default': 'Pack {number}',
  'packs.badName': 'That pack name is empty or already used.',

  /* ---------- Edit tab: block designs ---------- */

  'size.title': 'Size',
  'size.cards': 'Cards',
  'size.rows': 'Rows',
  'size.picks': 'Picks',
  'size.apply': 'Apply',

  'design.title': 'Design',
  'design.shiftLeft': 'Shift left',
  'design.shiftRight': 'Shift right',
  'design.shiftUp': 'Shift up',
  'design.shiftDown': 'Shift down',
  'design.invert': 'Invert',
  'design.mirrorSideways': 'Mirror left to right',
  'design.mirrorUpDown': 'Mirror top to bottom',
  'design.realign': 'Realign',
  'design.clearFloats': 'Clear long floats',
  'design.clear': 'Clear design',
  'design.import': 'Import a black and white image',
  'design.imported': 'Imported a {width} by {height} design.',
  'design.badImage': 'That image could not be read.',

  'twill.title': 'Background twill',
  'twill.S': 'S-twill',
  'twill.Z': 'Z-twill',

  'threadingEditor.title': 'Threading',

  'convert.title': 'Convert',
  'convert.brocade': 'Make a brocade with this as the ground weave',

  /* ---------- Edit tab: selvedges ---------- */

  'selvedges.title': 'Selvedges',
  'selvedges.explained': 'Selvedge cards sit outside the design and turn the same way on every pick. New cards use the first colour.',
  'selvedges.howToEdit': 'Click a card number to give the whole card the first colour, or a hole to colour one thread; right-click uses the second colour. Click S or Z to swap the threading, F or B to swap the turning direction.',
  'selvedges.left': 'Left',
  'selvedges.right': 'Right',
  'selvedges.mirrorToLeft': 'Mirror to left',
  'selvedges.mirrorToRight': 'Mirror to right',
  'selvedges.mirror.hint': 'Replaces the other selvedge: cards in reverse order, S and Z swapped',
  'selvedges.colourCard': 'Colour the whole card',
  'selvedges.turn': 'Turn',
  'selvedges.swapTurn': 'Swap forwards and backwards',

  /* ---------- Edit tab: brocade ---------- */

  'brocade.title': 'Wefts and ground weave',
  'brocade.chooseWeft': 'Weft:',
  'brocade.weft': 'Weft',
  'brocade.weft.default': 'Weft {letter}',
  'brocade.name': 'Name',
  'brocade.colour': 'Colour',
  'brocade.ground': 'Ground weave: {name} ({kind}).',
  'brocade.noGround': 'No ground weave: all cards turn forwards.',
  'brocade.useGround': 'Use as ground weave',
  'brocade.openGround': 'Open a threaded-in, double-face, twill or twist-patterned pattern to use it as the ground weave.',
  'brocade.removeGround': 'Remove ground weave',

  /* ---------- Edit tab: fonts and lettered bands ---------- */

  'font.title': 'Font',
  'font.letterHeight': 'Letter height (cards)',
  'font.defaultWidth': 'Default width',
  'font.kerning': 'Kerning',
  'font.threading': 'Threading',
  'font.letters': 'Letters',
  'font.newLetter': 'Letter',
  'font.addLetter': 'Add letter',
  'font.moveUp': 'Move up',
  'font.moveDown': 'Move down',
  'font.deleteLetter': 'Delete letter',
  'font.typeFirst': 'Type the letter to add first.',
  'font.hasLetter': 'The font already has the letter "{letter}".',

  'letter.title': 'Letter {letter}',
  'letter.letter': 'Letter',
  'letter.name': 'Name',
  'letter.width': 'Width',
  'letter.spaceBefore': 'Space before',
  'letter.spaceAfter': 'Space after',
  'letter.explained': 'Draw the letter: cards run across, the band runs down the page. Drag to paint; right-click or Shift to erase.',

  'band.font': 'Font: {name}, {letters} letters, {height} cards high.',
  'band.font.unnamed': 'unnamed',
  'band.noFont': 'Load a GTT font file to start.',
  'band.loadFont': 'Load a font',
  'band.useOpenFont': 'Use this open font',
  'band.notAFont': 'That file is not a GTT font.',
  'band.cannotLoadFont': 'Could not load the font. {reason}',
  'band.title': 'Band text',
  'band.text': 'Text',
  'band.explained': 'Each character you type is one letter of the font. Letters with longer names can be added with the buttons.',
  'band.removeLast': 'Remove last',
  'band.missingLetters': 'Not in the font: {letters}',
  'band.toDoubleface': 'Save as a double-face pattern',

  /* ---------- importing from Twisted Threads ---------- */

  'twt.badJson': 'This Twisted Threads file is not valid JSON ({reason}).',
  'twt.incomplete': 'This does not look like a Twisted Threads pattern: some required parts are missing.',
  'twt.unknownType': 'Unknown Twisted Threads pattern type "{type}".',
  'twt.freehand': '"{name}" is a freehand drawing in Twisted Threads. It has no tablet turning to weave, so GTT Web cannot open it.',
  'twt.name.default': 'Twisted Threads pattern',
  'twt.fewHoles': 'This pattern uses {holes}-hole tablets. GTT works with 3 to 8 holes, so the band may not look exactly as it does in Twisted Threads.',
  'twt.manyColours': 'Twisted Threads used more than 16 colours. Only the first 16 are kept.',
  'twt.emptyHoles': 'Some holes are empty in Twisted Threads. GTT has no empty holes, so they are shown in palette colour {number} (light grey).',
  // The rest are written into the notes of the imported pattern
  'twt.imported.individual': 'Imported from Twisted Threads (individual pattern).',
  'twt.imported.allTogether': 'Imported from Twisted Threads (all together pattern).',
  'twt.imported.doubleFaced': 'Imported from Twisted Threads (double faced pattern).',
  'twt.imported.brokenTwill': 'Imported from Twisted Threads (3/1 broken twill pattern).',
  'twt.threadingNotes': 'Threading notes: {notes}',
  'twt.weavingNotes': 'Weaving notes: {notes}',
  'twt.weft': 'Weft colour: palette colour {number} ({colour}).',
  'twt.tags': 'Tags: {tags}.',
  'twt.borders': 'Border tablets: {left} on the left, {right} on the right.',
  'twt.startRow': 'Weaving starts at Twisted Threads row {row}; the threading shown is the tablets\u2019 position at that row.'
};
