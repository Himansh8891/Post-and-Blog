import React, { useEffect, useState } from "react";
import Axios from "axios";
import { useParams, Link } from "react-router-dom";
import LoadingDotsIcon from "./LoadingDotsIcon";
import Post from "./Post";
function ProfilePost() {
  const [isLoading, setisLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const { username } = useParams();
  useEffect(() => {
    const ourRequest = Axios.CancelToken.source();
    async function fetchData() {
      try {
        const response = await Axios.get(`/profile/${username}/posts`, {
          cancelToken: ourRequest.token,
        });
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
  }, [username]);
  if (isLoading) return <LoadingDotsIcon />;
  return (
    <div className="list-group">
      {posts.map((post) => {
        return <Post noAuthor={true} post={post} key={post._id} />;
      })}
    </div>
  );
}
export default ProfilePost;
