const { expect } = require("chai");
const userController = require("../src/controllers/user");
const db = require("../src/dbClient");

describe("User Controller", () => {
  beforeEach((done) => {
    db.flushdb(done);
  });

  describe("Create", () => {
    it("should create a new user", (done) => {
      const user = { username: "axel", firstname: "Axel", lastname: "Thoumyre" };
      userController.create(user, (err, result) => {
        expect(err).to.be.null;
        expect(result).to.equal("OK");
        done();
      });
    });

    it("should not create a user with missing fields", (done) => {
      const user = { username: "axel" };
      userController.create(user, (err, result) => {
        expect(err).to.not.be.null;
        expect(err.message).to.equal("Missing fields");
        done();
      });
    });

    it("should not create a user that already exists", (done) => {
      const user = { username: "axel", firstname: "Axel", lastname: "Thoumyre" };
      userController.create(user, () => {
        userController.create(user, (err, result) => {
          expect(err).to.not.be.null;
          expect(err.message).to.equal("User already exists");
          done();
        });
      });
    });
  });

  describe("Get", () => {
    it("should get an existing user", (done) => {
      const user = { username: "axel", firstname: "Axel", lastname: "Thoumyre" };
      userController.create(user, () => {
        userController.get("axel", (err, result) => {
          expect(err).to.be.null;
          expect(result).to.deep.equal({ firstname: "Axel", lastname: "Thoumyre" });
          done();
        });
      });
    });

    it("should not get a user that does not exist", (done) => {
      userController.get("unknown", (err, result) => {
        expect(err).to.not.be.null;
        expect(err.message).to.equal("User not found");
        done();
      });
    });
  });

  after((done) => {
    db.flushdb(done);
  });
});