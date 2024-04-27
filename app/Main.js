import React, { useState, useReducer, useEffect, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useImmerReducer } from "use-immer";
import Header from "./components/Header";
import HomeGuest from "./components/HomeGuest";
import Footer from "./components/footer";
import About from "./components/About";
import Terms from "./components/Terms";
import Home from "./components/Home";
const CreatePost = React.lazy(() => import("./components/CreatePost"));
const ViewSinglePost = React.lazy(() => import("./components/ViewSinglePost"));
const Chat = React.lazy(() => import("./components/Chat"));
import FlashMessage from "./components/FlashMessage";
import StateContext from "./StateContext";
import DispatchContext from "./DispatchContext";
import Profile from "./components/Profile";
import EditPost from "./components/EditPost";
import NotFound from "./components/NotFound";
import Axios from "axios";
Axios.defaults.baseURL = process.env.BACKENDURL || "https://mybackendforreactapp-kzyi.onrender.com";
const Search = React.lazy(() => import("./components/Search"));
import { CSSTransition } from "react-transition-group";
import LoadingDotsIcon from "./components/LoadingDotsIcon";
function Main() {
  const initialstate = {
    LoggedIn: Boolean(localStorage.getItem("complexapp_token")),
    addFlashMessage: [],
    user: {
      token: localStorage.getItem("complexapp_token"),
      username: localStorage.getItem("complexapp_username"),
      avatar: localStorage.getItem("complexapp_avatar"),
    },
    isSearchOpen: false,
    isChatOpen: false,
    unreadChatCount: 0,
  };
  function OurReducer(draft, action) {
    switch (action.type) {
      case "login":
        draft.LoggedIn = true;
        draft.user = action.data;
        break;
      case "logout":
        draft.LoggedIn = false;
        draft.isChatOpen = false;
        break;
      case "flashMessage":
        draft.addFlashMessage.push(action.value);
        break;
      case "openSearch":
        draft.isSearchOpen = true;
        break;
      case "closeSearch":
        draft.isSearchOpen = false;
        break;
      case "toggleChat":
        draft.isChatOpen = !draft.isChatOpen;
        break;
      case "closeChat":
        draft.isChatOpen = false;
        break;
      case "incrementUnreadChatCount":
        draft.unreadChatCount++;
        break;
      case "clearUnreadChatCount":
        draft.unreadChatCount = 0;
        break;
    }
  }
  const [state, dispatch] = useImmerReducer(OurReducer, initialstate);
  useEffect(() => {
    if (state.LoggedIn) {
      localStorage.setItem("complexapp_token", state.user.token);
      localStorage.setItem("complexapp_avatar", state.user.avatar);
      localStorage.setItem("complexapp_username", state.user.username);
    } else {
      localStorage.removeItem("complexapp_token");
      localStorage.removeItem("complexapp_avatar");
      localStorage.removeItem("complexapp_username");
    }
  }, [state.LoggedIn]);
  //check if token is still valid or not
  useEffect(() => {
    if (state.LoggedIn) {
      const ourResponse = Axios.CancelToken.source();
      async function fetchResults() {
        try {
          const response = await Axios.post(
            "http://localhost:8080/checkToken",
            { token: state.user.token },
            { cancelToken: ourResponse.token }
          );
          if (!response.data) {
            dispatch({ type: "logout" });
            dispatch({
              type: "flashMessage",
              value: "Your Session has expired Please Login again",
            });
          }
        } catch (e) {
          console.log("There was a problem or the request was cancelled");
        }
      }
      fetchResults();
      return () => ourResponse.cancel();
    }
  }, []);
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        <BrowserRouter>
          <FlashMessage message={state.addFlashMessage} />
          <Header />
          <Suspense fallback={<LoadingDotsIcon />}>
            <Routes>
              <Route
                path="/"
                element={state.LoggedIn ? <Home /> : <HomeGuest />}
              />
              <Route
                path="/create-post"
                element={state.LoggedIn ? <CreatePost /> : <HomeGuest />}
              />
              <Route
                path="/post/:id"
                element={state.LoggedIn ? <ViewSinglePost /> : <HomeGuest />}
              />
              <Route
                path="/profile/:username/*"
                element={state.LoggedIn ? <Profile /> : <HomeGuest />}
              />
              <Route
                path="/post/:id/edit"
                element={state.LoggedIn ? <EditPost /> : <HomeGuest />}
              />
              <Route
                path="/about-us"
                element={state.LoggedIn ? <About /> : <HomeGuest />}
              />
              <Route
                path="/terms"
                element={state.LoggedIn ? <Terms /> : <HomeGuest />}
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <CSSTransition
            timeout={330}
            in={state.isSearchOpen}
            classNames={"search-overlay"}
            unmountOnExit
          >
            <div className="search-overlay">
              <Suspense fallback="">
                <Search />
              </Suspense>
            </div>
          </CSSTransition>
          <Suspense fallback="">{state.LoggedIn && <Chat />}</Suspense>
          <Footer />
        </BrowserRouter>
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}
const root = ReactDOM.createRoot(document.querySelector("#app"));
root.render(<Main />);
