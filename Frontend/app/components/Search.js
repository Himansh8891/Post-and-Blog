import React, { useEffect, useContext } from "react";
import DispatchContext from "../DispatchContext";
import { useImmer } from "use-immer";
import Axios from "axios";
import { Link } from "react-router-dom";
import Post from "./Post";
function Search() {
  const appDispatch = useContext(DispatchContext);
  const [state, setstate] = useImmer({
    searchItem: "",
    result: [],
    show: "neither",
    requestCount: 0,
  });
  useEffect(() => {
    document.addEventListener("keyup", searchKeyPressHandler);
    return () => document.removeEventListener("keyup", searchKeyPressHandler);
  }, []);
  useEffect(() => {
    if (state.searchItem.trim()) {
      setstate((draft) => {
        draft.show = "loading";
      });
      const delay = setTimeout(() => {
        setstate((draft) => {
          draft.requestCount++;
        });
      }, 700);
      return () => clearTimeout(delay);
    } else {
      setstate((draft) => {
        draft.show = "neither";
      });
    }
  }, [state.searchItem]);
  useEffect(() => {
    if (state.requestCount) {
      const ourResponse = Axios.CancelToken.source();
      async function fetchResults() {
        try {
          const response = await Axios.post(
            "/search",
            { searchTerm: state.searchItem },
            { cancelToken: ourResponse.token }
          );
          setstate((draft) => {
            draft.result = response.data;
            draft.show = "results";
          });
        } catch (e) {
          console.log("There was a problem or the request was cancelled");
        }
      }
      fetchResults();
      return () => ourResponse.cancel();
    }
  }, [state.requestCount]);
  function searchKeyPressHandler(e) {
    if (e.keyCode == 27) {
      appDispatch({ type: "closeSearch" });
    }
  }
  function handleInput(e) {
    const value = e.target.value;
    setstate((draft) => {
      draft.searchItem = value;
    });
  }
  return (
    <>
      <div className="search-overlay-top shadow-sm">
        <div className="container container--narrow">
          <label htmlFor="live-search-field" className="search-overlay-icon">
            <i className="fas fa-search"></i>
          </label>
          <input
            onChange={handleInput}
            autoFocus
            type="text"
            autoComplete="off"
            id="live-search-field"
            className="live-search-field"
            placeholder="What are you interested in?"
          />
          <span
            onClick={() => appDispatch({ type: "closeSearch" })}
            className="close-live-search"
          >
            <i className="fas fa-times-circle"></i>
          </span>
        </div>
      </div>
      <div className="search-overlay-bottom">
        <div className="container container--narrow py-3">
          <div
            className={
              "circle-loader " +
              (state.show == "loading" ? "circle-loader--visible" : "")
            }
          ></div>
          <div
            className={
              "live-search-results" +
              (state.show == "results" ? "live-search-results--visible" : "")
            }
          >
            {Boolean(state.result.length) && (
              <div className="list-group shadow-sm">
                <div className="list-group-item active">
                  <strong>Search Results</strong> ({state.result.length}{" "}
                  {state.result.length > 1 ? "items" : "item"} found)
                </div>
                {state.result.map((post) => {
                  return (
                    <Post
                      post={post}
                      key={post._id}
                      onClick={() => appDispatch({ type: "closeSearch" })}
                    />
                  );
                })}
              </div>
            )}
            {!Boolean(state.result.length) && (
              <p className="alert alert-danger text-center shadow-sm">
                Sorry we could not find any result for that search.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export default Search;
