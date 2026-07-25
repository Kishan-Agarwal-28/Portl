import { Card, CardContent, CardHeader, CardTitle, CardTitleGroup } from '@/components/ui/card';
import View from '@/components/ui/view';
import  Text  from '@/components/ui/text';
import tw from 'twrnc';
import { THEME, useTheme } from '@/lib/theme';
import Separator from '@/components/ui/separator';
import Skeleton from '@/components/ui/skeleton';
import Bg from '@/components/bg';
import Button from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/lib/client';
import { useAuthStore } from '@/lib/auth-store';
import { toast } from '@/components/ui/sonner';
import { FlashList } from '@shopify/flash-list';
import Badge from '@/components/ui/badge';

const Index = () => {
  const {theme} = useTheme();
  const organization = useAuthStore((state) => state.currentOrganization);
  const {data,isLoading,error}=useQuery(
    orpc.visitors.list.queryOptions({
      input:{
        organizationId:organization?.id??'',
        limit:10,
      },
      enabled:!organization?.id,
    })
  )
  if(error){
    console.log(error);
    toast.error(error.message);
  }
  const visitors = data?.visitors.filter(visitor => visitor.status !== 'pending')??[];
  return (
   <>
   <Bg/>
   <View style={tw`flex-1 items-center justify-center p-4 gap-2`}>
    <Card style={tw`w-full h-40 flex items-center justify-center`}>
      <CardContent style={tw`flex items-center justify-center`}>
        <Text style={tw`text-lg font-extrabold`}>
          Scan QR Code
          </Text> 
          <Text style={{
            color: THEME[theme].colors.mutedForeground,
            fontSize: THEME[theme].typography.sm,
          }}>
            Pre-approved visitors
          </Text>
      </CardContent>
    </Card>
    <Separator/>
    <Card style={{
      ...tw`w-full h-15 flex items-center justify-center bg-transparent`,
      borderColor: THEME[theme].colors.borderSecondary,
    }}>
      <CardContent style={tw`flex items-center justify-center`}>
        <Text style={tw`text-lg font-bold`}>
          Walk in Entry (manual)
        </Text>
      </CardContent>
    </Card>
    <Card style={tw`w-full h-15 flex items-center justify-center`}>
      <CardContent style={tw`flex items-center justify-center flex-row gap-2`}>
        {isLoading?(Array.from({ length: 5 }).map((_, index) => (
            <>
            {
              (index===1||index===3)?(
                <Separator key={`separator-${index}`} orientation="vertical" style={tw`h-full`} />
              ):(
                <Skeleton key={index} style={tw`w-1/4 h-10`} />
              )
            }
            </>
            
          ))):(
          <>
<View style={tw`flex items-center justify-center w-1/4`}>
          <Text style={tw`text-lg font-extrabold`}>
            14
          </Text>
          <Text style={{
            color: THEME[theme].colors.mutedForeground,
          }}>
            Entries
          </Text>
        </View>
        <Separator orientation="vertical" style={tw`h-full`} />
        <View style={tw`flex items-center justify-center w-1/4`}>
<Text style={tw`text-lg font-extrabold`}>
            11
          </Text>
          <Text style={{
            color: THEME[theme].colors.mutedForeground,
          }}>
            Exits
          </Text>
        </View>
        <Separator orientation="vertical" style={tw`h-full`} />
        <View style={tw`flex items-center justify-center w-1/4`}>
<Text style={tw`text-lg font-extrabold`}>
            3
          </Text>
          <Text style={{
            color: THEME[theme].colors.mutedForeground,
          }}>
            Inside now
          </Text>
        </View>
          </>
        )}
      </CardContent>
      </Card>
      <Card style={tw`w-full h-70 flex `}>
        <CardHeader>
          <CardTitleGroup style={tw`flex-row justify-between`}>
            <CardTitle>
              Recent Visitors
            </CardTitle>
              <Button
             title="Full log" 
             containerStyle={tw`w-20 h-6 p-0 m-0`}
             buttonStyle={tw`h-6 p-0 m-0 border-sm`}
             variant="outline"
              />
          </CardTitleGroup>
        </CardHeader>
        <CardContent style={tw`w-full h-30`}>
          <FlashList
          data={visitors}
          keyExtractor={(visitor)=>visitor.id}
          renderItem={({item:visitor})=>(
            <>
            <Card style={tw`w-full h-15 flex items-center justify-center`}>
              <CardContent style={tw`flex flex-row items-center justify-center`}>
                <Badge
                label={visitor.status}
                style={tw.style({
                "bg-green-500": visitor.status === "approved",
                "bg-red-500": visitor.status === "rejected",
                "bg-yellow-500": visitor.status === "exited",
                })}
                />
                <View style={tw`min-w-80 flex items-center justify-center`}>
                  <Text style={tw`text-lg font-bold`}>
                    {visitor.name}
                  </Text>
                  <Text style={tw`text-sm`}>
                    {visitor.flat}
                  </Text>
                </View>
              </CardContent>
            </Card>
            </>
          )}
          />
        </CardContent>
      </Card>
   </View>
   </>
  )
}
export default Index
