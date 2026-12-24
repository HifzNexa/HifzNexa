import {createBrowserClient} from "@supabase/ssr";

export function createClient(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)throw new Error("Supabase is not configured for this published site. Add the Supabase publishable key in GitHub repository Actions variables.");
 return createBrowserClient(url,key);
}
