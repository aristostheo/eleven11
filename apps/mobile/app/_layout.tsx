import { useEffect } from "react";
import { Platform, View, Text, Pressable } from "react-native";
import { Stack } from "expo-router";
import { ensureAuth } from "../src/lib/firebase";
import { startReminderTimezoneSync } from "../src/lib/reminders";

export default function RootLayout() {
  useEffect(() => {
    ensureAuth().catch((error) => console.warn("Sign-in failed:", error));
    if (Platform.OS === "web") return;
    const subscription = startReminderTimezoneSync();
    return () => subscription.remove();
  }, []);
  if (Platform.OS === "web") return <View style={{flex:1,backgroundColor:"#0a0814"}}><View style={{padding:10,backgroundColor:"#21163e",flexDirection:"row",alignItems:"center",justifyContent:"space-between"}}><Text style={{color:"white",flex:1}}>Offline portfolio demo · fictional data</Text><Pressable onPress={()=>{ if(typeof window!=="undefined") window.location.reload(); }}><Text style={{color:"white",fontWeight:"700"}}>Reset demo</Text></Pressable></View><View style={{flex:1,width:"100%",maxWidth:480,alignSelf:"center"}}><Stack screenOptions={{headerShown:false}} /></View></View>;
  return <Stack screenOptions={{ headerShown: false }} />;
}
