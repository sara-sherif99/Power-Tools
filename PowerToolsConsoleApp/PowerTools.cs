using Microsoft.Crm.Sdk.Messages;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Client;
using Microsoft.Xrm.Tooling.Connector;
using PowerToolsConsoleApp.Tools;
using System;
using System.Net.PeerToPeer;
using System.Security.Policy;
using System.ServiceModel.Description;
using System.Web.Script.Serialization;

namespace PowerToolsConsoleApp
{
    internal class PowerTools
    {
        static void Main(string[] args)
        {
            try
            {
                string connection = args[0];
                string toolName = args[1];

                OrganizationServiceProxy organizationServiceProxy = ConnectToCRM(connection);
                IOrganizationService organizationService = (IOrganizationService)organizationServiceProxy;

                switch (toolName)
                {
                    case "TryToConnect":
                        Console.Out.WriteLine(TryToConnect(organizationServiceProxy));
                        break;

                    case "ExecuteFetchXML":
                        Console.Out.WriteLine(ExecuteFetchXML.RunFetchXMLQuery(organizationService, args[2]));
                        break;

                    default:
                        return;
                }
            } catch(Exception ex){
                Console.Out.WriteLine(ex.Message);
            }
            
        }
        private static string TryToConnect(OrganizationServiceProxy organizationServiceProxy)
        {
            try
            {
                using (organizationServiceProxy)
                {
                    organizationServiceProxy.EnableProxyTypes();

                    var userId = ((WhoAmIResponse)organizationServiceProxy.Execute(new Microsoft.Crm.Sdk.Messages.WhoAmIRequest())).UserId;

                    if (userId != Guid.Empty)
                    {
                        return @"{""success"":true,""message"":""Connected Succesfully!""}";
                    }
                    else
                    {
                        Console.Out.WriteLine();
                        return @"{""success"":false,""message"":""Failed To Connect""}";
                    }
                }
            }
            catch (Exception ex)
            {
                 return $@"{{""success"":false,""message"":""{ex.Message}""}}";
            }

        }
        private static OrganizationServiceProxy ConnectToCRM(string connection)
        {
            try
            {
                JavaScriptSerializer serializer = new JavaScriptSerializer();
                Connection conn = serializer.Deserialize<Connection>(connection);

                ClientCredentials clientcredentials = new ClientCredentials();
                clientcredentials.UserName.UserName = conn.username;
                clientcredentials.UserName.Password = conn.password;
                System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12;
                Uri oUri = new Uri(conn.url + "/XRMServices/2011/Organization.svc");

                OrganizationServiceProxy serviceProxy = new OrganizationServiceProxy(oUri, null, clientcredentials, null);
                return serviceProxy;
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }
        class Connection
        {
            public string url { get; set; }
            public string username { get; set; }
            public string password { get; set; }
        }
    }
}
