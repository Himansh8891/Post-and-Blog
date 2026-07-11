import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Page from "./Page";
import Axios from "axios";
import DispatchContext from "../DispatchContext";
import StateContext from "../StateContext";
import { useImmerReducer } from "use-immer";

function CreatePost(props) {
  const navigate = useNavigate();
  const appDispatch = useContext(DispatchContext);
  const appState = useContext(StateContext);
  const initialState = {
    title: {
      value: "",
      hasErrors: false,
      message: "",
    },
    body: {
      value: "",
      hasErrors: false,
      message: "",
    },
    sendCount: 0,
  };
  function OurReducer(draft, action) {
    switch (action.type) {
      case "titleChange":
        draft.title.hasErrors = false;
        draft.title.value = action.value;
        break;
      case "bodyChange":
        draft.body.hasErrors = false;
        draft.body.value = action.value;
        break;
      case "titleRules":
        if (!action.value) {
          draft.title.hasErrors = true;
          draft.title.message = "You must provide a Title";
        }
        break;
      case "bodyRules":
        if (!action.value) {
          draft.body.hasErrors = true;
          draft.body.message = "You must provide a body";
        }
        break;
      case "submitRequest":
        if (!draft.title.hasErrors && !draft.body.hasErrors) {
          draft.sendCount++;
        }
        break;
    }
  }
  const [state, dispatch] = useImmerReducer(OurReducer, initialState);
  useEffect(() => {
    if (state.sendCount) {
      async function fetchData() {
        try {
          const response = await Axios.post("/create-post", {
            title: state.title.value,
            body: state.body.value,
            token: appState.user.token,
          });
          appDispatch({
            type: "flashMessage",
            value: "Congrats! on creating a post",
          });
          navigate(`/post/${response.data}`);
          console.log("New Post Created");
        } catch (e) {
          console.log(e);
        }
      }
      fetchData();
    }
  }, [state.sendCount]);

  async function handleSubmit(e) {
    e.preventDefault();
    dispatch({ type: "titleRules", value: state.title.value });
    dispatch({ type: "bodyRules", value: state.body.value });
    dispatch({ type: "submitRequest" });
  }

  return (
    <Page title="Create New Post">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="post-title" className="text-muted mb-1">
            <small>Title</small>
          </label>
          <input
            onBlur={(e) =>
              dispatch({ type: "titleRules", value: e.target.value })
            }
            onChange={(e) => {
              dispatch({ type: "titleChange", value: e.target.value });
            }}
            autoFocus
            name="title"
            id="post-title"
            className="form-control form-control-lg form-control-title"
            type="text"
            placeholder=""
            autoComplete="off"
          />
          {state.title.hasErrors && (
            <div className="alert alert-danger small liveValidateMessage">
              {state.title.message}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="post-body" className="text-muted mb-1 d-block">
            <small>Body Content</small>
          </label>
          <textarea
            onBlur={(e) =>
              dispatch({ type: "bodyRules", value: e.target.value })
            }
            onChange={(e) => {
              dispatch({ type: "bodyChange", value: e.target.value });
            }}
            name="body"
            id="post-body"
            className="body-content tall-textarea form-control"
            type="text"
          ></textarea>
          {state.body.hasErrors && (
            <div className="alert alert-danger small liveValidateMessage">
              {state.body.message}
            </div>
          )}
        </div>

        <button className="btn btn-primary">Save New Post</button>
      </form>
    </Page>
  );
}
export default CreatePost;
