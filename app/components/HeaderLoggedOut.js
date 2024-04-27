import React, { useEffect, useState, useContext } from "react";
import Axios from "axios";
import DispatchContext from "../DispatchContext";

function HeaderLoggedOut(props) {
  const [username, setusername] = useState();
  const [password, setpassword] = useState();
  const appDispatch = useContext(DispatchContext);
  async function handlesubmit(e) {
    e.preventDefault();
    try {
      const response = await Axios.post("/login", {
        username,
        password,
      });
      console.log(response)
      if (response.data) {
        appDispatch({ type: "login", data: response.data });
        appDispatch({
          type: "flashMessage",
          value: "You have Successfully Logged in.",
        });
      } else {
        console.log("Incorrect Credentials");
        appDispatch({
          type: "flashMessage",
          value: "Incorrect Credentials.",
        });
      }
    } catch (e) {
      console.error("Error");
    }
  }
  return (
    <form onSubmit={handlesubmit} className="mb-0 pt-2 pt-md-0">
      <div className="row align-items-center">
        <div className="col-md mr-0 pr-md-0 mb-3 mb-md-0">
          <input
            onChange={(e) => {
              setusername(e.target.value);
            }}
            name="username"
            className="form-control form-control-sm input-dark"
            type="text"
            placeholder="Username"
            autoComplete="off"
          />
        </div>
        <div className="col-md mr-0 pr-md-0 mb-3 mb-md-0">
          <input
            onChange={(e) => {
              setpassword(e.target.value);
            }}
            name="password"
            className="form-control form-control-sm input-dark"
            type="password"
            placeholder="Password"
          />
        </div>
        <div className="col-md-auto">
          <button className="btn btn-success btn-sm">Sign In</button>
        </div>
      </div>
    </form>
  );
}
export default HeaderLoggedOut;
