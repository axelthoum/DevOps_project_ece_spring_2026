const db = require("../dbClient");

module.exports = {
  create: (user, callback) => {
    if (!user.username || !user.firstname || !user.lastname) {
      return callback(new Error("Missing fields"), null);
    }
    db.hgetall(user.username, (err, res) => {
      if (err) return callback(err, null);
      if (res) return callback(new Error("User already exists"), null);
      db.hmset(user.username, {
        firstname: user.firstname,
        lastname: user.lastname,
      }, (err, res) => {
        if (err) return callback(err, null);
        callback(null, "OK");
      });
    });
  },

  get: (username, callback) => {
    if (!username) {
      return callback(new Error("Missing username"), null);
    }
    db.hgetall(username, (err, res) => {
      if (err) return callback(err, null);
      if (!res) return callback(new Error("User not found"), null);
      callback(null, res);
    });
  },
};