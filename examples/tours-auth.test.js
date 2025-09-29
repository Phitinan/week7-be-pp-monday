const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app"); // Your Express app
const api = supertest(app);
const Job = require("../models/tourModel");
const User = require("../models/userModel");

const tours = [
  {
    name: "Helsinki in 5 Days Job",
    info: "Discover the charm of Helsinki in 5 days with our expert guides.",
    image: "https://www.course-api.com/images/tours/tour-1.jpeg",
    price: "1900",
  },
  {
    name: "London in 7 Days Job",
    info: "Explore the best of London in 7 days with our expert guides.",
    image: "https://www.course-api.com/images/tours/tour-2.jpeg",
    price: "2195",
  },
];
 
let token = null;

beforeAll(async () => {
  await User.deleteMany({});
  const result = await api.post("/api/users/signup").send({
    name: "John Doe",
    email: "john@example.com",
    password: "R3g5T7#gh",
    phone_number: "1234567890",
    gender: "Male",
    date_of_birth: "1990-01-01",
    membership_status: "Inactive",
  });
  token = result.body.token;
});

describe("Given there are initially some tours saved", () => {
  beforeEach(async () => {
    await Job.deleteMany({});
    await Promise.all([
      api
        .post("/api/tours")
        .set("Authorization", "bearer " + token)
        .send(tours[0]),
      api
        .post("/api/tours")
        .set("Authorization", "bearer " + token)
        .send(tours[1]),
    ]);
  });

  it("should return all tours as JSON when GET /api/tours is called", async () => {
    await api
      .get("/api/tours")
      .set("Authorization", "bearer " + token)
      .expect(200)
      .expect("Content-Type", /application\/json/);
  });

  it("should create one tour when POST /api/tours is called", async () => {
    const newJob = {
      name: "Paris in 3 Days Job",
      info: "Experience the beauty of Paris in just 3 days.",
      image: "https://www.course-api.com/images/tours/tour-3.jpeg",
      price: "1500",
    };
    await api
      .post("/api/tours")
      .set("Authorization", "bearer " + token)
      .send(newJob)
      .expect(201);
  });

  it("should return one tour by ID when GET /api/tours/:id is called", async () => {
    const tour = await Job.findOne();
    await api
      .get("/api/tours/" + tour._id)
      .set("Authorization", "bearer " + token)
      .expect(200)
      .expect("Content-Type", /application\/json/);
  });

  it("should update one tour by ID when PUT /api/tours/:id is called", async () => {
    const tour = await Job.findOne();
    const updatedJob = {
      info: "Updated tour information.",
      price: 2000,
    };
    const response = await api
      .put(`/api/tours/${tour._id}`)
      .set("Authorization", "bearer " + token)
      .send(updatedJob)
      .expect(200)
      .expect("Content-Type", /application\/json/);
  
    console.log("Response body:", response.body);
  
    const updatedJobCheck = await Job.findById(tour._id);
    console.log("Updated tour:", updatedJobCheck);
  
    expect(updatedJobCheck.info).toBe(updatedJob.info);
    expect(updatedJobCheck.price).toBe(updatedJob.price);
  });
  

  it("should delete one tour by ID when DELETE /api/tours/:id is called", async () => {
    const tour = await Job.findOne();
    await api
      .delete("/api/tours/" + tour._id)
      .set("Authorization", "bearer " + token)
      .expect(204);
    const tourCheck = await Job.findById(tour._id);
    expect(tourCheck).toBeNull();
  });
});

afterAll(() => {
  mongoose.connection.close();
});
