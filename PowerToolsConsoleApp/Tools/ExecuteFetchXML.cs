using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

namespace PowerToolsConsoleApp.Tools
{
    public static class ExecuteFetchXML
    {
        public static string RunFetchXMLQuery(IOrganizationService organizationService, string fetchXML)
        {
            if (fetchXML != null || fetchXML != string.Empty)
            {
                EntityCollection result = organizationService.RetrieveMultiple(new FetchExpression(fetchXML));
                if (result?.Entities?.Count > 0)
                {
                    JavaScriptSerializer serializer = new JavaScriptSerializer();
                    return serializer.Serialize(result);
                }
                else
                    return null;

            }
            else
                return null;
        }
    }
}
