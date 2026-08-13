// Birthday Email Automator — emoji-safe (body + subject)
// Run setupBirthdayTriggers() once. Run testEmail() to preview.

var FRIENDS = [
  {
    name: "**",
    email: "**",
    bday: "**",
    subject: "Happy Birthday! 🎂🎉",
    plainBody: "Hi, Wish you a very Happy Birthday 🥳🎈\n\nLove,\nPranathi",
    htmlBody: "<p>Hi, Wish you a very Happy Birthday 🥳🎈</p><p>Love,<br>Pranathi</p>"
  },
  {
    name: "**",
    email: "**",
    bday: "**",
    subject: "**! 🎂🎉",
    plainBody: "**",
    htmlBody: **

  },
];

// Converts emoji characters to HTML entities so they render in all email clients
function emojiToEntities(str) {
  var result = '';
  for (var i = 0; i < str.length; i++) {
    var code = str.codePointAt(i);
    if (code > 0xFFFF) {
      // Surrogate pair (most emojis) — convert to &#xXXXXX;
      result += '&#x' + code.toString(16).toUpperCase() + ';';
      i++; // skip the second surrogate
    } else if (code > 127) {
      result += '&#x' + code.toString(16).toUpperCase() + ';';
    } else {
      result += str[i];
    }
  }
  return result;
}

// Encode subject with Base64 UTF-8 (RFC 2047) for emoji support
function encodeSubject(subject) {
  var encoded = Utilities.base64Encode(subject, Utilities.Charset.UTF_8);
  return '=?UTF-8?B?' + encoded + '?=';
}

function setupBirthdayTriggers() {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('checkAndSendBirthdays')
    .timeBased()
    .everyDays(1)
    .atHour(0)
    .create();
  Logger.log('Done! Google will check birthdays every day at 12 MidNight.');
}

function checkAndSendBirthdays() {
  var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'MM-dd');
  FRIENDS.forEach(function(friend) {
    if (friend.bday === today) {
      sendBirthdayEmail(friend);
    }
  });
}

function sendBirthdayEmail(friend) {
  var subj  = friend.subject.replace(/{name}/g, friend.name);
  var plain = friend.plainBody.replace(/{name}/g, friend.name);
  var html  = friend.htmlBody.replace(/{name}/g, friend.name);

  // Convert emojis in HTML body to safe HTML entities
  var safeHtml = emojiToEntities(html);

  GmailApp.sendEmail(
    friend.email,
    encodeSubject(subj),
    plain,
    {
      htmlBody: safeHtml,
      name: 'Me'   // change this to your name
    }
  );
  Logger.log('Sent to ' + friend.name + ' <' + friend.email + '>');
}

function testEmail() {
  var me = Session.getActiveUser().getEmail();
  FRIENDS.forEach(function(friend) {
    var subj  = '[TEST] ' + friend.subject.replace(/{name}/g, friend.name);
    var plain = friend.plainBody.replace(/{name}/g, friend.name);
    var html  = friend.htmlBody.replace(/{name}/g, friend.name);
    var safeHtml = emojiToEntities(html);
    GmailApp.sendEmail(
      me,
      encodeSubject(subj),
      plain,
      { htmlBody: safeHtml, name: 'Me' }
    );
    Logger.log('Test sent for ' + friend.name + ' to ' + me);
  });
}
