const chai = require("chai");
const chaiHttp = require("chai-http");
const app = require("../src/index");
const db = require("../src/dbClient");

chai.use(chaiHttp);
const { expect } = chai;

describe("User REST API", () => {
  beforeEach((done) => {
    db.flushdb(done);
  });

  describe("POST /user", () => {
    it("should create a new user", (done) => {
      const user = { username: "axel", firstname: "Axel", lastname: "Thoumyre" };
      chai.request(app)
        .post("/user")
        .send(user)
        .end((err, res) => {
          expect(res).to.have.status(201);
          expect(res.body.status).to.equal("success");
          done();
        });
    });

    it("should not create a user with missing fields", (done) => {
      chai.request(app)
        .post("/user")
        .send({ username: "axel" })
        .end((err, res) => {
          expect(res).to.have.status(400);
          done();
        });
    });
  });

  describe("GET /user/:username", () => {
    it("should get an existing user", (done) => {
      const user = { username: "axel", firstname: "Axel", lastname: "Thoumyre" };
      chai.request(app)
        .post("/user")
        .send(user)
        .end(() => {
          chai.request(app)
            .get("/user/axel")
            .end((err, res) => {
              expect(res).to.have.status(200);
              expect(res.body.data.firstname).to.equal("Axel");
              done();
            });
        });
    });

    it("should return 404 for a non-existing user", (done) => {
      chai.request(app)
        .get("/user/unknown")
        .end((err, res) => {
          expect(res).to.have.status(404);
          done();
        });
    });
  });

  after((done) => {
    db.flushdb(done);
  });
});