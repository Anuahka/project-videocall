import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { getStreamToken } from '../lib/api';
import useAuthUser from '../hooks/useAuthUser.js';
import { useEffect, useState } from 'react';
import {
  Channel,
  ChannelHeader,
  Chat,
  MessageList,
  MessageInput,
  Window,
  Thread,


} from 'stream-chat-react';
import { StreamChat } from 'stream-chat';
import ChatLoader from '../components/ChatLoader.jsx';
import { toast } from 'react-hot-toast';
import CallButton from '../components/CallButton.jsx';


const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const ChatPage = () => {
  const {id:targetUserId} = useParams();



  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);

  const {authUser} = useAuthUser();

  const {data:tokenData}=useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser,

  });

  useEffect(()=>{
    const initChat = async () => {
      if(!tokenData?.token || !authUser) return;

      try{
        console.log("Initializing chat client...");
        const client = StreamChat.getInstance(STREAM_API_KEY);

        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullName,
            image: authUser.profilePic,
          },
          tokenData.token
        );
        const channelId = [authUser._id, targetUserId].sort().join("-");
        const currChannel = client.channel("messaging", channelId, {
          members: [authUser._id, targetUserId],
        });
        await currChannel.watch();
        setChatClient(client);
        setChannel(currChannel);

      }catch(error){
        console.error("Error initializing chat:", error);
        toast.error("Could not load chat. Please try again later.");
      }finally{
        setLoading(false);

      }              

    }
     initChat()
  },[tokenData, authUser, targetUserId]);

  const handleVideoCall = () => {
    if(channel){
      const callUrl = `${window.location.origin}/call/${channel.id}`;
      channel.sendMessage({
        text: `I have started a VC. Join me here: ${callUrl}`,
      });
      
      toast.success("Video call link sent in chat!");
    }

  };

  if(loading || !chatClient || !channel) return <ChatLoader />;

  
  return (
    <div className='h-[93vh]'>
      <Chat client={chatClient}>
        <Channel channel={channel}>
          <div className='w-full relative'>
            <CallButton handleVideoCall= {handleVideoCall}/>
          <Window>
            <ChannelHeader />
            <MessageList />
            <MessageInput focus />
          </Window>
          </div> 
          <Thread />
        </Channel>
      </Chat>
    </div>
  )
}

export default ChatPage