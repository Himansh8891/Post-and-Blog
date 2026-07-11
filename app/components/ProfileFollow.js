import React, { useEffect, useState, useContext } from "react";
import Axios from "axios";
import { useParams, Link } from "react-router-dom";
import StateContext from "../StateContext";
import LoadingDotsIcon from "./LoadingDotsIcon";
function ProfileFollow(props) {
  const [isLoading, setisLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const { username } = useParams();
  const appState = useContext(StateContext);
  useEffect(() => {
    const ourRequest = Axios.CancelToken.source();
    async function fetchData() {
      try {
        const response = await Axios.get(
          `/profile/${username}/${props.action}`,
          { cancelToken: ourRequest.token }
        );
        setPosts(response.data);
        setisLoading(false);
      } catch (e) {
        console.log("There was error in profile");
      }
    }
    fetchData();
    return () => {
      ourRequest.cancel();
    };
  }, [props.action]);
  if (isLoading) return <LoadingDotsIcon />;
  return (
    <div className="list-group">
      {posts.map((follower, index) => {
        return (
          <Link
            key={index}
            to={`/profile/${follower.username}`}
            className="list-group-item list-group-item-action"
          >
            <img className="avatar-tiny" src={follower.avatar} />
            {follower.username}
          </Link>
        );
      })}
    </div>
  );
}
export default ProfileFollow;
